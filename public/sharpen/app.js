const els = { amount: document.getElementById('amount') };

SingleApp.create({
  inputs: () => [els.amount],
  render(ctx, state) {
    const img = state.image.img;
    ctx.drawImage(img, 0, 0);
    Effects.sharpen(ctx, img.width, img.height, +els.amount.value);
  },
});
