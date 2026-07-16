const els = { block: document.getElementById('block') };

SingleApp.create({
  inputs: () => [els.block],
  render(ctx, state) {
    const img = state.image.img;
    Effects.pixelate(ctx, img, img.width, img.height, +els.block.value);
  },
});
