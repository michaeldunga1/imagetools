const state = {
  images: [],
};

const els = {
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  browseBtn: document.getElementById('browseBtn'),
  imageList: document.getElementById('imageList'),
  columns: document.getElementById('columns'),
  rows: document.getElementById('rows'),
  gap: document.getElementById('gap'),
  padding: document.getElementById('padding'),
  borderRadius: document.getElementById('borderRadius'),
  outputWidth: document.getElementById('outputWidth'),
  fitMode: document.getElementById('fitMode'),
  bgColor: document.getElementById('bgColor'),
  gapValue: document.getElementById('gapValue'),
  paddingValue: document.getElementById('paddingValue'),
  radiusValue: document.getElementById('radiusValue'),
  widthValue: document.getElementById('widthValue'),
  canvas: document.getElementById('canvas'),
  previewEmpty: document.getElementById('previewEmpty'),
  previewMeta: document.getElementById('previewMeta'),
  downloadBtn: document.getElementById('downloadBtn'),
  clearBtn: document.getElementById('clearBtn'),
};

function getSettings() {
  return {
    columns: Math.max(1, parseInt(els.columns.value, 10) || 1),
    rows: Math.max(1, parseInt(els.rows.value, 10) || 1),
    gap: parseInt(els.gap.value, 10),
    padding: parseInt(els.padding.value, 10),
    borderRadius: parseInt(els.borderRadius.value, 10),
    outputWidth: parseInt(els.outputWidth.value, 10),
    fitMode: els.fitMode.value,
    bgColor: els.bgColor.value,
  };
}

function updateLabels() {
  els.gapValue.textContent = `${els.gap.value}px`;
  els.paddingValue.textContent = `${els.padding.value}px`;
  els.radiusValue.textContent = `${els.borderRadius.value}px`;
  els.widthValue.textContent = `${els.outputWidth.value}px`;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      resolve({ img, url, name: file.name, file });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to load ${file.name}`));
    };
    img.src = url;
  });
}

async function addFiles(files) {
  const imageFiles = Array.from(files).filter((f) => f.type.startsWith('image/'));
  for (const file of imageFiles) {
    try {
      const entry = await loadImage(file);
      state.images.push(entry);
    } catch {
      // skip invalid images
    }
  }
  renderImageList();
  renderGrid();
}

function removeImage(index) {
  const entry = state.images[index];
  if (entry) {
    URL.revokeObjectURL(entry.url);
    state.images.splice(index, 1);
    renderImageList();
    renderGrid();
  }
}

function clearAll() {
  for (const entry of state.images) {
    URL.revokeObjectURL(entry.url);
  }
  state.images = [];
  renderImageList();
  renderGrid();
}

function renderImageList() {
  els.imageList.innerHTML = '';
  state.images.forEach((entry, index) => {
    const item = document.createElement('div');
    item.className = 'image-item';
    item.innerHTML = `
      <img src="${entry.url}" alt="">
      <div class="image-item-info">
        <div class="image-item-name">${escapeHtml(entry.name)}</div>
        <div class="image-item-index">#${index + 1}</div>
      </div>
      <button type="button" class="image-item-remove" data-index="${index}" aria-label="Remove">×</button>
    `;
    els.imageList.appendChild(item);
  });

  els.clearBtn.disabled = state.images.length === 0;
  els.downloadBtn.disabled = state.images.length === 0;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageInCell(ctx, img, x, y, w, h, fitMode, radius) {
  ctx.save();
  drawRoundedRect(ctx, x, y, w, h, radius);
  ctx.clip();

  const imgRatio = img.width / img.height;
  const cellRatio = w / h;
  let drawW, drawH, drawX, drawY;

  if (fitMode === 'cover') {
    if (imgRatio > cellRatio) {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x + (w - drawW) / 2;
      drawY = y;
    } else {
      drawW = w;
      drawH = w / imgRatio;
      drawX = x;
      drawY = y + (h - drawH) / 2;
    }
  } else {
    if (imgRatio > cellRatio) {
      drawW = w;
      drawH = w / imgRatio;
      drawX = x;
      drawY = y + (h - drawH) / 2;
    } else {
      drawH = h;
      drawW = h * imgRatio;
      drawX = x + (w - drawW) / 2;
      drawY = y;
    }
  }

  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.restore();
}

function renderGrid() {
  const settings = getSettings();
  const { columns, rows, gap, padding, borderRadius, outputWidth, fitMode, bgColor } = settings;
  const totalCells = columns * rows;
  const usedImages = state.images.length;

  if (usedImages === 0) {
    els.canvas.hidden = true;
    els.previewEmpty.hidden = false;
    els.previewMeta.textContent = 'Add images to begin';
    return;
  }

  els.canvas.hidden = false;
  els.previewEmpty.hidden = true;

  const cellWidth = (outputWidth - padding * 2 - gap * (columns - 1)) / columns;
  const cellHeight = cellWidth;
  const outputHeight = padding * 2 + cellHeight * rows + gap * (rows - 1);

  const dpr = window.devicePixelRatio || 1;
  const displayScale = Math.min(1, (els.canvas.parentElement.clientWidth - 48) / outputWidth);

  els.canvas.width = outputWidth * dpr;
  els.canvas.height = outputHeight * dpr;
  els.canvas.style.width = `${outputWidth * displayScale}px`;
  els.canvas.style.height = `${outputHeight * displayScale}px`;

  const ctx = els.canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, outputWidth, outputHeight);

  for (let i = 0; i < totalCells; i++) {
    const col = i % columns;
    const row = Math.floor(i / columns);
    const x = padding + col * (cellWidth + gap);
    const y = padding + row * (cellHeight + gap);

    if (i < usedImages) {
      drawImageInCell(ctx, state.images[i].img, x, y, cellWidth, cellHeight, fitMode, borderRadius);
    } else {
      ctx.save();
      drawRoundedRect(ctx, x, y, cellWidth, cellHeight, borderRadius);
      ctx.fillStyle = adjustColor(bgColor, -8);
      ctx.fill();
      ctx.restore();
    }
  }

  const filled = Math.min(usedImages, totalCells);
  const extra = Math.max(0, usedImages - totalCells);
  let meta = `${columns}×${rows} grid · ${filled} cell${filled !== 1 ? 's' : ''} filled`;
  if (extra > 0) {
    meta += ` · ${extra} image${extra !== 1 ? 's' : ''} not shown`;
  }
  meta += ` · ${outputWidth}×${Math.round(outputHeight)}px`;
  els.previewMeta.textContent = meta;
}

function adjustColor(hex, amount) {
  const num = parseInt(hex.slice(1), 16);
  const r = Math.max(0, Math.min(255, ((num >> 16) & 0xff) + amount));
  const g = Math.max(0, Math.min(255, ((num >> 8) & 0xff) + amount));
  const b = Math.max(0, Math.min(255, (num & 0xff) + amount));
  return `rgb(${r}, ${g}, ${b})`;
}

function downloadGrid() {
  if (state.images.length === 0) return;

  const link = document.createElement('a');
  link.download = `grid-${Date.now()}.png`;
  link.href = els.canvas.toDataURL('image/png');
  link.click();
}

function setupDropzone() {
  els.dropzone.addEventListener('click', () => els.fileInput.click());
  els.browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.fileInput.click();
  });

  els.fileInput.addEventListener('change', () => {
    if (els.fileInput.files.length) {
      addFiles(els.fileInput.files);
      els.fileInput.value = '';
    }
  });

  els.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.dropzone.classList.add('dragover');
  });

  els.dropzone.addEventListener('dragleave', () => {
    els.dropzone.classList.remove('dragover');
  });

  els.dropzone.addEventListener('drop', (e) => {
    e.preventDefault();
    els.dropzone.classList.remove('dragover');
    if (e.dataTransfer.files.length) {
      addFiles(e.dataTransfer.files);
    }
  });
}

function setupControls() {
  const inputs = [
    els.columns, els.rows, els.gap, els.padding,
    els.borderRadius, els.outputWidth, els.fitMode, els.bgColor,
  ];

  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      updateLabels();
      renderGrid();
    });
  });

  document.querySelectorAll('.stepper-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.target);
      const delta = parseInt(btn.dataset.delta, 10);
      const min = parseInt(target.min, 10) || 1;
      const max = parseInt(target.max, 10) || 20;
      target.value = Math.max(min, Math.min(max, parseInt(target.value, 10) + delta));
      renderGrid();
    });
  });

  els.imageList.addEventListener('click', (e) => {
    const btn = e.target.closest('.image-item-remove');
    if (btn) {
      removeImage(parseInt(btn.dataset.index, 10));
    }
  });

  els.downloadBtn.addEventListener('click', downloadGrid);
  els.clearBtn.addEventListener('click', clearAll);

  window.addEventListener('resize', renderGrid);
}

updateLabels();
setupDropzone();
setupControls();
