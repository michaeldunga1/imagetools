const els = {
  strength: document.getElementById('strength'),
  size: document.getElementById('size'),
};

SingleApp.create({
  inputs: () => [els.strength, els.size],
  render(ctx, state) {
    const img = state.image.img;
    ctx.drawImage(img, 0, 0);
    Effects.vignette(ctx, img.width, img.height, +els.strength.value, +els.size.value);
  },
});
