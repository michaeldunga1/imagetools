const state = { angle: 0, flipH: 1, flipV: 1 };
const angle = document.getElementById('angle');

function getRotatedSize(img) {
  const rad = (state.angle * Math.PI) / 180;
  const sin = Math.abs(Math.sin(rad));
  const cos = Math.abs(Math.cos(rad));
  return {
    w: Math.round(img.width * cos + img.height * sin),
    h: Math.round(img.width * sin + img.height * cos),
  };
}

const app = SingleApp.create({
  inputs: () => [angle],
  onLoad: () => {
    state.angle = 0;
    state.flipH = 1;
    state.flipV = 1;
    angle.value = 0;
  },
  getSize(s) {
    return getRotatedSize(s.image.img);
  },
  render(ctx, s) {
    const img = s.image.img;
    const { w, h } = getRotatedSize(img);
    const rad = (state.angle * Math.PI) / 180;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(rad);
    ctx.scale(state.flipH, state.flipV);
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();
  },
  meta: (s) => {
    const { w, h } = getRotatedSize(s.image.img);
    return `${w}×${h}px · ${state.angle}°`;
  },
});

angle.addEventListener('input', () => {
  state.angle = +angle.value;
  app.render();
});

document.querySelectorAll('[data-rot]').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.angle = (state.angle + parseInt(btn.dataset.rot, 10)) % 360;
    angle.value = state.angle;
    app.render();
  });
});

document.querySelectorAll('[data-flip]').forEach((btn) => {
  btn.addEventListener('click', () => {
    if (btn.dataset.flip === 'h') state.flipH *= -1;
    else state.flipV *= -1;
    app.render();
  });
});
