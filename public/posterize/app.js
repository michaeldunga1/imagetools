const els = { levels: document.getElementById('levels') };

SingleApp.create({
  inputs: () => [els.levels],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const data = Effects.getPixels(ctx, w, h);
    Effects.posterize(data, +els.levels.value);
    Effects.putPixels(ctx, data);
  },
});
