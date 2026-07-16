const els = {
  borderW: document.getElementById('borderW'),
  padding: document.getElementById('padding'),
  color: document.getElementById('color'),
};

SingleApp.create({
  inputs: () => [els.borderW, els.padding, els.color],
  getSize(s) {
    const bw = +els.borderW.value;
    const pad = +els.padding.value;
    return { w: s.image.img.width + (bw + pad) * 2, h: s.image.img.height + (bw + pad) * 2 };
  },
  render(ctx, state) {
    const img = state.image.img;
    const bw = +els.borderW.value;
    const pad = +els.padding.value;
    const w = img.width + (bw + pad) * 2;
    const h = img.height + (bw + pad) * 2;
    ctx.fillStyle = els.color.value;
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, bw + pad, bw + pad);
  },
});
