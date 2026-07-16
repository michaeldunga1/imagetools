const els = { radius: document.getElementById('radius'), bg: document.getElementById('bg') };

SingleApp.create({
  inputs: () => [els.radius, els.bg],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    const r = +els.radius.value;
    ctx.fillStyle = els.bg.value;
    ctx.fillRect(0, 0, w, h);
    IT.drawRoundedImage(ctx, img, 0, 0, w, h, r);
  },
});
