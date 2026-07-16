const els = {
  format: document.getElementById('format'),
  quality: document.getElementById('quality'),
  sizeHint: document.getElementById('sizeHint'),
};

SingleApp.create({
  inputs: () => [els.format, els.quality],
  render(ctx, state) {
    ctx.drawImage(state.image.img, 0, 0);
    updateHint();
  },
  download(canvas) {
    const ext = els.format.value === 'image/jpeg' ? 'jpg' : 'webp';
    IT.download(canvas, `compressed-${Date.now()}.${ext}`, els.format.value, +els.quality.value / 100);
  },
});

function updateHint() {
  const canvas = document.getElementById('canvas');
  if (canvas.hidden) return;
  const data = canvas.toDataURL(els.format.value, +els.quality.value / 100);
  const bytes = Math.round((data.length - 'data:image/xxx;base64,'.length) * 0.75);
  const kb = (bytes / 1024).toFixed(1);
  els.sizeHint.textContent = `Estimated size: ~${kb} KB`;
}

els.quality.addEventListener('input', updateHint);
els.format.addEventListener('change', updateHint);
