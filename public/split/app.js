const els = {
  cols: document.getElementById('cols'),
  rows: document.getElementById('rows'),
};

let tiles = [];

const app = SingleApp.create({
  inputs: () => [els.cols, els.rows],
  render(ctx, state) {
    ctx.drawImage(state.image.img, 0, 0);
    const img = state.image.img;
    const cols = +els.cols.value;
    const rows = +els.rows.value;
    const tw = Math.floor(img.width / cols);
    const th = Math.floor(img.height / rows);
    tiles = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const tc = document.createElement('canvas');
        tc.width = tw;
        tc.height = th;
        tc.getContext('2d').drawImage(img, c * tw, r * th, tw, th, 0, 0, tw, th);
        tiles.push({ canvas: tc, name: `tile-${r + 1}-${c + 1}.png` });
      }
    }
  },
  meta: (s) => {
    const cols = +els.cols.value;
    const rows = +els.rows.value;
    return `${s.image.img.width}×${s.image.img.height}px · ${cols * rows} tiles`;
  },
  download: () => {
    tiles.forEach((t, i) => setTimeout(() => IT.download(t.canvas, t.name), i * 200));
  },
});
