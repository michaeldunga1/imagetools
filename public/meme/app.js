const els = {
  topText: document.getElementById('topText'),
  bottomText: document.getElementById('bottomText'),
  fontSize: document.getElementById('fontSize'),
};

function drawMemeText(ctx, text, y, w, size) {
  if (!text.trim()) return;
  ctx.font = `700 ${size}px Impact, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 10;
  ctx.strokeStyle = '#000';
  ctx.fillStyle = '#fff';
  ctx.strokeText(text.toUpperCase(), w / 2, y);
  ctx.fillText(text.toUpperCase(), w / 2, y);
}

SingleApp.create({
  inputs: () => [els.topText, els.bottomText, els.fontSize],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const size = +els.fontSize.value;
    drawMemeText(ctx, els.topText.value, size * 0.8, w, size);
    drawMemeText(ctx, els.bottomText.value, h - size * 0.8, w, size);
  },
});
