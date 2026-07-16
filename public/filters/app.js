const els = {
  filter: document.getElementById('filter'),
  intensity: document.getElementById('intensity'),
};

SingleApp.create({
  inputs: () => [els.filter, els.intensity],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    if (els.filter.value === 'none') return;
    const data = Effects.getPixels(ctx, w, h);
    const result = Effects.applyFilter(data, els.filter.value, +els.intensity.value);
    Effects.putPixels(ctx, result);
  },
});
