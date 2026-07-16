const els = {
  color: document.getElementById('color'),
  strength: document.getElementById('strength'),
};

SingleApp.create({
  inputs: () => [els.color, els.strength],
  render(ctx, state) {
    const img = state.image.img;
    ctx.drawImage(img, 0, 0);
    Effects.tint(ctx, img.width, img.height, els.color.value, +els.strength.value);
  },
});
