window.IT = {
  loadImage(file) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => resolve({ img, url, name: file.name, file });
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Failed to load ${file.name}`));
      };
      img.src = url;
    });
  },

  revoke(entry) {
    if (entry?.url) URL.revokeObjectURL(entry.url);
  },

  setupSingleImage(opts) {
    const { dropzone, fileInput, browseBtn, onLoad, onClear } = opts;

    dropzone.addEventListener('click', () => fileInput.click());
    browseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files[0];
      if (file?.type.startsWith('image/')) {
        try { await onLoad(file); } catch { /* skip */ }
      }
      fileInput.value = '';
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      const file = e.dataTransfer.files[0];
      if (file?.type.startsWith('image/')) {
        try { await onLoad(file); } catch { /* skip */ }
      }
    });

    if (onClear) opts.clearBtn?.addEventListener('click', onClear);
  },

  setupMultiImage(opts) {
    const { dropzone, fileInput, browseBtn, onLoad } = opts;

    dropzone.addEventListener('click', () => fileInput.click());
    browseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      fileInput.click();
    });

    const handle = async (files) => {
      const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
      if (list.length) {
        try { await onLoad(list); } catch { /* skip */ }
      }
    };

    fileInput.addEventListener('change', async () => {
      await handle(fileInput.files);
      fileInput.value = '';
    });

    dropzone.addEventListener('dragover', (e) => {
      e.preventDefault();
      dropzone.classList.add('dragover');
    });
    dropzone.addEventListener('dragleave', () => dropzone.classList.remove('dragover'));
    dropzone.addEventListener('drop', async (e) => {
      e.preventDefault();
      dropzone.classList.remove('dragover');
      await handle(e.dataTransfer.files);
    });
  },

  fitCanvas(canvas, width, height, parent) {
    const dpr = window.devicePixelRatio || 1;
    const maxW = (parent?.clientWidth || width) - 48;
    const scale = Math.min(1, maxW / width);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width * scale}px`;
    canvas.style.height = `${height * scale}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  },

  showPreview({ canvas, empty, hasImage, meta, metaText, width, height }) {
    canvas.hidden = !hasImage;
    empty.hidden = hasImage;
    if (hasImage && meta) {
      meta.textContent = metaText || `${width}×${height}px`;
    } else if (meta) {
      meta.textContent = 'Upload an image to begin';
    }
  },

  download(canvas, filename, mime = 'image/png', quality) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = quality != null
      ? canvas.toDataURL(mime, quality)
      : canvas.toDataURL(mime);
    link.click();
  },

  bindInputs(inputs, callback) {
    inputs.forEach((el) => el?.addEventListener('input', callback));
  },

  hexToRgba(hex, alpha) {
    const num = parseInt(hex.slice(1), 16);
    const r = (num >> 16) & 0xff;
    const g = (num >> 8) & 0xff;
    const b = num & 0xff;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  },

  clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  },

  drawRoundedImage(ctx, img, x, y, w, h, radius) {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, x, y, w, h);
    ctx.restore();
  },

  navHtml(active) {
    const tools = window.IT_TOOLS || [];
    const links = tools.map((t) =>
      `<a href="${t.path}" class="nav-link${t.id === active ? ' active' : ''}">${t.short}</a>`
    ).join('');
    return `<nav class="app-nav">
      <a href="/" class="nav-brand">ImageTools</a>
      <div class="nav-links nav-scroll">${links}</div>
    </nav>`;
  },

  pageShell({ title, icon, tagline, active, body, scripts = [] }) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — ImageTools</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Instrument+Serif:ital@0;1&family=Impact&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <div class="app">
    ${IT.navHtml(active)}
    <header class="header">
      <div class="logo"><span class="logo-icon">${icon}</span><h1>${title}</h1></div>
      <p class="tagline">${tagline}</p>
    </header>
    ${body}
  </div>
  <script src="/shared/tools.js"></script>
  ${scripts.map((s) => `<script src="${s}"></script>`).join('\n  ')}
</body>
</html>`;
  },
};
