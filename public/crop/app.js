const els = {
  preset: document.getElementById('preset'),
  cropL: document.getElementById('cropL'),
  cropT: document.getElementById('cropT'),
  cropW: document.getElementById('cropW'),
  cropH: document.getElementById('cropH'),
};

function computeCrop(img) {
  let w = +els.cropW.value;
  let h = +els.cropH.value;
  if (els.preset.value !== 'free') {
    const [pw, ph] = els.preset.value.split(':').map(Number);
    h = w / (pw / ph) * (img.width / img.height);
    if (h > 100) {
      h = 100;
      w = h * (pw / ph) * (img.height / img.width);
    }
  }
  const sw = (w / 100) * img.width;
  const sh = (h / 100) * img.height;
  return {
    sx: (+els.cropL.value / 100) * img.width,
    sy: (+els.cropT.value / 100) * img.height,
    sw,
    sh,
  };
}

SingleApp.create({
  inputs: () => [els.preset, els.cropL, els.cropT, els.cropW, els.cropH],
  getSize(s) {
    const c = computeCrop(s.image.img);
    return { w: Math.round(c.sw), h: Math.round(c.sh) };
  },
  render(ctx, state) {
    const img = state.image.img;
    const c = computeCrop(img);
    ctx.drawImage(img, c.sx, c.sy, c.sw, c.sh, 0, 0, c.sw, c.sh);
  },
});

els.preset.addEventListener('change', () => {
  if (els.preset.value !== 'free') els.cropW.dispatchEvent(new Event('input'));
});
