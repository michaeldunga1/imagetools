const els = {
  wmText: document.getElementById('wmText'),
  opacity: document.getElementById('opacity'),
  size: document.getElementById('size'),
  style: document.getElementById('style'),
};

SingleApp.create({
  inputs: () => [els.wmText, els.opacity, els.size, els.style],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const text = els.wmText.value;
    const alpha = +els.opacity.value / 100;
    const fontSize = +els.size.value;
    ctx.font = `600 ${fontSize}px "DM Sans", sans-serif`;
    ctx.fillStyle = IT.hexToRgba('#ffffff', alpha);
    ctx.strokeStyle = IT.hexToRgba('#000000', alpha * 0.5);
    ctx.lineWidth = 1;

    if (els.style.value === 'single') {
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(text, w / 2, h / 2);
      ctx.fillText(text, w / 2, h / 2);
    } else if (els.style.value === 'corner') {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      ctx.strokeText(text, w - 20, h - 20);
      ctx.fillText(text, w - 20, h - 20);
    } else {
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.rotate(-Math.PI / 6);
      const step = fontSize * 4;
      for (let y = -h; y < h; y += step) {
        for (let x = -w; x < w; x += ctx.measureText(text).width + step) {
          ctx.strokeText(text, x, y);
          ctx.fillText(text, x, y);
        }
      }
      ctx.restore();
    }
  },
});
