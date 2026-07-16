const els = { amount: document.getElementById('amount') };

SingleApp.create({
  inputs: () => [els.amount],
  render(ctx, state) {
    const img = state.image.img;
    ctx.filter = `blur(${+els.amount.value}px)`;
    ctx.drawImage(img, 0, 0);
    ctx.filter = 'none';
  },
});
