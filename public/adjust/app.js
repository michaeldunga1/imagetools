const els = {
  brightness: document.getElementById('brightness'),
  contrast: document.getElementById('contrast'),
  saturation: document.getElementById('saturation'),
  hue: document.getElementById('hue'),
  exposure: document.getElementById('exposure'),
};

SingleApp.create({
  inputs: () => Object.values(els),
  render(ctx, state) {
    const img = state.image.img;
    const w = img.width;
    const h = img.height;
    ctx.drawImage(img, 0, 0);
    const data = Effects.getPixels(ctx, w, h);
    Effects.adjust(data, {
      brightness: +els.brightness.value,
      contrast: +els.contrast.value,
      saturation: +els.saturation.value,
      hue: +els.hue.value,
      exposure: +els.exposure.value,
    });
    Effects.putPixels(ctx, data);
  },
});
