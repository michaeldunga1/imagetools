const els = {
  amount: document.getElementById('amount'),
  size: document.getElementById('size'),
};

SingleApp.create({
  inputs: () => [els.amount, els.size],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const data = Effects.getPixels(ctx, w, h);
    Effects.noise(data, +els.amount.value, +els.size.value);
    Effects.putPixels(ctx, data);
  },
});
