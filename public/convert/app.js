const els = {
  format: document.getElementById('format'),
  quality: document.getElementById('quality'),
};

SingleApp.create({
  inputs: () => [els.format, els.quality],
  render(ctx, state) {
    ctx.drawImage(state.image.img, 0, 0);
  },
  download(canvas) {
    const fmt = els.format.value;
    const ext = fmt === 'image/png' ? 'png' : fmt === 'image/jpeg' ? 'jpg' : 'webp';
    const q = fmt === 'image/png' ? undefined : +els.quality.value / 100;
    IT.download(canvas, `converted-${Date.now()}.${ext}`, fmt, q);
  },
});
