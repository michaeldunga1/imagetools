const els = {
  shadow: document.getElementById('shadow'),
  highlight: document.getElementById('highlight'),
  intensity: document.getElementById('intensity'),
};

SingleApp.create({
  inputs: () => [els.shadow, els.highlight, els.intensity],
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const data = Effects.getPixels(ctx, w, h);
    Effects.duotone(data, els.shadow.value, els.highlight.value, +els.intensity.value / 100);
    Effects.putPixels(ctx, data);
  },
});
