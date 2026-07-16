window.SingleApp = {
  create(opts = {}) {
    const state = { image: null, extra: opts.extra || {} };
    const els = {
      dropzone: document.getElementById('dropzone'),
      fileInput: document.getElementById('fileInput'),
      browseBtn: document.getElementById('browseBtn'),
      imageThumb: document.getElementById('imageThumb'),
      thumbImg: document.getElementById('thumbImg'),
      removeImageBtn: document.getElementById('removeImageBtn'),
      canvas: document.getElementById('canvas'),
      previewEmpty: document.getElementById('previewEmpty'),
      previewMeta: document.getElementById('previewMeta'),
      downloadBtn: document.getElementById('downloadBtn'),
      clearBtn: document.getElementById('clearBtn'),
    };

    async function load(file) {
      if (state.image) IT.revoke(state.image);
      state.image = await IT.loadImage(file);
      if (els.thumbImg) els.thumbImg.src = state.image.url;
      if (els.imageThumb) els.imageThumb.hidden = false;
      if (els.dropzone) els.dropzone.hidden = true;
      els.clearBtn.disabled = false;
      els.downloadBtn.disabled = false;
      opts.onLoad?.(state);
      render();
    }

    function clear() {
      if (state.image) IT.revoke(state.image);
      state.image = null;
      if (els.imageThumb) els.imageThumb.hidden = true;
      if (els.dropzone) els.dropzone.hidden = false;
      els.clearBtn.disabled = true;
      els.downloadBtn.disabled = true;
      render();
    }

    function render() {
      if (!state.image) {
        IT.showPreview({ canvas: els.canvas, empty: els.previewEmpty, hasImage: false, meta: els.previewMeta });
        return;
      }
      const { img } = state.image;
      const dims = opts.getSize?.(state, els) || { w: img.width, h: img.height };
      const ctx = IT.fitCanvas(els.canvas, dims.w, dims.h, els.canvas.parentElement);
      opts.render?.(ctx, state, els);
      IT.showPreview({
        canvas: els.canvas,
        empty: els.previewEmpty,
        hasImage: true,
        meta: els.previewMeta,
        metaText: opts.meta?.(state, els) || `${dims.w}×${dims.h}px`,
      });
    }

    IT.setupSingleImage({
      dropzone: els.dropzone,
      fileInput: els.fileInput,
      browseBtn: els.browseBtn,
      clearBtn: els.clearBtn,
      onLoad: load,
      onClear: clear,
    });

    els.removeImageBtn?.addEventListener('click', clear);
    els.downloadBtn.addEventListener('click', () => {
      if (!state.image) return;
      opts.download?.(els.canvas, state) || IT.download(els.canvas, `image-${Date.now()}.png`);
    });

    if (opts.inputs) IT.bindInputs(opts.inputs(), render);
    window.addEventListener('resize', render);

    return { state, els, render, clear, load };
  },
};
