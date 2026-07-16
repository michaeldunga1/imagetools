const els = {
  width: document.getElementById('width'),
  height: document.getElementById('height'),
  lockRatio: document.getElementById('lockRatio'),
};

let ratio = 1;

const app = SingleApp.create({
  inputs: () => [els.width, els.height, els.lockRatio],
  onLoad: (s) => {
    ratio = s.image.img.width / s.image.img.height;
    els.width.value = s.image.img.width;
    els.height.value = s.image.img.height;
  },
  getSize: () => ({
    w: parseInt(els.width.value, 10) || 1,
    h: parseInt(els.height.value, 10) || 1,
  }),
  render(ctx, state) {
    const w = parseInt(els.width.value, 10) || 1;
    const h = parseInt(els.height.value, 10) || 1;
    ctx.drawImage(state.image.img, 0, 0, w, h);
  },
});

els.width.addEventListener('input', () => {
  if (els.lockRatio.checked) els.height.value = Math.round(els.width.value / ratio);
  app.render();
});
els.height.addEventListener('input', () => {
  if (els.lockRatio.checked) els.width.value = Math.round(els.height.value * ratio);
  app.render();
});
