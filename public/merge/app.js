const els = {
  direction: document.getElementById('direction'),
  gap: document.getElementById('gap'),
  bg: document.getElementById('bg'),
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  browseBtn: document.getElementById('browseBtn'),
  imageList: document.getElementById('imageList'),
  canvas: document.getElementById('canvas'),
  previewEmpty: document.getElementById('previewEmpty'),
  previewMeta: document.getElementById('previewMeta'),
  downloadBtn: document.getElementById('downloadBtn'),
  clearBtn: document.getElementById('clearBtn'),
};

const state = { images: [] };

async function addFiles(files) {
  for (const file of files) {
    try { state.images.push(await IT.loadImage(file)); } catch { /* skip */ }
  }
  renderList();
  render();
}

function renderList() {
  els.imageList.innerHTML = state.images.map((e, i) => `
    <div class="image-item">
      <img src="${e.url}" alt="">
      <div class="image-item-info"><div class="image-item-name">${e.name}</div></div>
      <button type="button" class="image-item-remove" data-i="${i}">×</button>
    </div>`).join('');
  els.clearBtn.disabled = !state.images.length;
  els.downloadBtn.disabled = !state.images.length;
}

function render() {
  if (!state.images.length) {
    IT.showPreview({ canvas: els.canvas, empty: els.previewEmpty, hasImage: false, meta: els.previewMeta });
    return;
  }
  const gap = +els.gap.value;
  const horiz = els.direction.value === 'h';
  const sizes = state.images.map((e) => ({ w: e.img.width, h: e.img.height }));
  let totalW, totalH;
  if (horiz) {
    totalW = sizes.reduce((s, x) => s + x.w, 0) + gap * (sizes.length - 1);
    totalH = Math.max(...sizes.map((x) => x.h));
  } else {
    totalW = Math.max(...sizes.map((x) => x.w));
    totalH = sizes.reduce((s, x) => s + x.h, 0) + gap * (sizes.length - 1);
  }
  const ctx = IT.fitCanvas(els.canvas, totalW, totalH, els.canvas.parentElement);
  ctx.fillStyle = els.bg.value;
  ctx.fillRect(0, 0, totalW, totalH);
  let offset = 0;
  state.images.forEach((e, i) => {
    const { w, h } = sizes[i];
    if (horiz) {
      ctx.drawImage(e.img, offset, (totalH - h) / 2, w, h);
      offset += w + gap;
    } else {
      ctx.drawImage(e.img, (totalW - w) / 2, offset, w, h);
      offset += h + gap;
    }
  });
  IT.showPreview({ canvas: els.canvas, empty: els.previewEmpty, hasImage: true, meta: els.previewMeta, metaText: `${totalW}×${totalH}px · ${state.images.length} images` });
}

function clear() {
  state.images.forEach((e) => IT.revoke(e));
  state.images = [];
  renderList();
  render();
}

IT.setupMultiImage({ dropzone: els.dropzone, fileInput: els.fileInput, browseBtn: els.browseBtn, onLoad: addFiles });
IT.bindInputs([els.direction, els.gap, els.bg], render);
els.imageList.addEventListener('click', (e) => {
  const btn = e.target.closest('.image-item-remove');
  if (btn) { IT.revoke(state.images[+btn.dataset.i]); state.images.splice(+btn.dataset.i, 1); renderList(); render(); }
});
els.clearBtn.addEventListener('click', clear);
els.downloadBtn.addEventListener('click', () => IT.download(els.canvas, `merge-${Date.now()}.png`));
window.addEventListener('resize', render);
