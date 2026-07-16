const state = {
  image: null,
};

const els = {
  dropzone: document.getElementById('dropzone'),
  fileInput: document.getElementById('fileInput'),
  browseBtn: document.getElementById('browseBtn'),
  imageThumb: document.getElementById('imageThumb'),
  thumbImg: document.getElementById('thumbImg'),
  removeImageBtn: document.getElementById('removeImageBtn'),
  textContent: document.getElementById('textContent'),
  fontFamily: document.getElementById('fontFamily'),
  fontSize: document.getElementById('fontSize'),
  fontSizeValue: document.getElementById('fontSizeValue'),
  bold: document.getElementById('bold'),
  italic: document.getElementById('italic'),
  textColor: document.getElementById('textColor'),
  textAlign: document.getElementById('textAlign'),
  positionGrid: document.getElementById('positionGrid'),
  posX: document.getElementById('posX'),
  posY: document.getElementById('posY'),
  posXValue: document.getElementById('posXValue'),
  posYValue: document.getElementById('posYValue'),
  maxWidth: document.getElementById('maxWidth'),
  maxWidthValue: document.getElementById('maxWidthValue'),
  shadowEnabled: document.getElementById('shadowEnabled'),
  shadowBlur: document.getElementById('shadowBlur'),
  shadowBlurValue: document.getElementById('shadowBlurValue'),
  shadowColor: document.getElementById('shadowColor'),
  bgEnabled: document.getElementById('bgEnabled'),
  bgColor: document.getElementById('bgColor'),
  bgOpacity: document.getElementById('bgOpacity'),
  bgOpacityValue: document.getElementById('bgOpacityValue'),
  bgPadding: document.getElementById('bgPadding'),
  bgPaddingValue: document.getElementById('bgPaddingValue'),
  canvas: document.getElementById('canvas'),
  previewEmpty: document.getElementById('previewEmpty'),
  previewMeta: document.getElementById('previewMeta'),
  downloadBtn: document.getElementById('downloadBtn'),
  clearBtn: document.getElementById('clearBtn'),
};

function getSettings() {
  return {
    text: els.textContent.value,
    fontFamily: els.fontFamily.value,
    fontSize: parseInt(els.fontSize.value, 10),
    bold: els.bold.checked,
    italic: els.italic.checked,
    textColor: els.textColor.value,
    textAlign: els.textAlign.value,
    posX: parseInt(els.posX.value, 10),
    posY: parseInt(els.posY.value, 10),
    maxWidth: parseInt(els.maxWidth.value, 10),
    shadowEnabled: els.shadowEnabled.checked,
    shadowBlur: parseInt(els.shadowBlur.value, 10),
    shadowColor: els.shadowColor.value,
    bgEnabled: els.bgEnabled.checked,
    bgColor: els.bgColor.value,
    bgOpacity: parseInt(els.bgOpacity.value, 10) / 100,
    bgPadding: parseInt(els.bgPadding.value, 10),
  };
}

function updateLabels() {
  els.fontSizeValue.textContent = `${els.fontSize.value}px`;
  els.posXValue.textContent = `${els.posX.value}%`;
  els.posYValue.textContent = `${els.posY.value}%`;
  els.maxWidthValue.textContent = `${els.maxWidth.value}%`;
  els.shadowBlurValue.textContent = `${els.shadowBlur.value}px`;
  els.bgOpacityValue.textContent = `${els.bgOpacity.value}%`;
  els.bgPaddingValue.textContent = `${els.bgPadding.value}px`;
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => resolve({ img, url, name: file.name });
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to load ${file.name}`));
    };
    img.src = url;
  });
}

async function setImage(file) {
  if (state.image) {
    URL.revokeObjectURL(state.image.url);
  }
  state.image = await loadImage(file);
  els.thumbImg.src = state.image.url;
  els.imageThumb.hidden = false;
  els.dropzone.hidden = true;
  els.clearBtn.disabled = false;
  els.downloadBtn.disabled = false;
  render();
}

function clearImage() {
  if (state.image) {
    URL.revokeObjectURL(state.image.url);
    state.image = null;
  }
  els.imageThumb.hidden = true;
  els.dropzone.hidden = false;
  els.clearBtn.disabled = true;
  els.downloadBtn.disabled = true;
  render();
}

function hexToRgba(hex, alpha) {
  const num = parseInt(hex.slice(1), 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function wrapText(ctx, text, maxWidth) {
  const paragraphs = text.split('\n');
  const lines = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(' ');
    let current = '';

    for (const word of words) {
      const test = current ? `${current} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = word;
      } else {
        current = test;
      }
    }

    lines.push(current || ' ');
  }

  return lines;
}

function getTextBlockMetrics(ctx, lines, fontSize, lineHeight, padding) {
  let maxLineWidth = 0;
  for (const line of lines) {
    maxLineWidth = Math.max(maxLineWidth, ctx.measureText(line).width);
  }

  const textHeight = lines.length * fontSize * lineHeight;
  return {
    width: maxLineWidth + padding * 2,
    height: textHeight + padding * 2,
    textHeight,
    maxLineWidth,
  };
}

function render() {
  if (!state.image) {
    els.canvas.hidden = true;
    els.previewEmpty.hidden = false;
    els.previewMeta.textContent = 'Upload an image to begin';
    return;
  }

  const settings = getSettings();
  const { img } = state.image;
  const width = img.width;
  const height = img.height;

  els.canvas.hidden = false;
  els.previewEmpty.hidden = true;

  const dpr = window.devicePixelRatio || 1;
  const displayScale = Math.min(1, (els.canvas.parentElement.clientWidth - 48) / width);

  els.canvas.width = width * dpr;
  els.canvas.height = height * dpr;
  els.canvas.style.width = `${width * displayScale}px`;
  els.canvas.style.height = `${height * displayScale}px`;

  const ctx = els.canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.drawImage(img, 0, 0, width, height);

  if (!settings.text.trim()) {
    els.previewMeta.textContent = `${width}×${height}px`;
    return;
  }

  const fontWeight = settings.bold ? '700' : '400';
  const fontStyle = settings.italic ? 'italic' : 'normal';
  const lineHeight = 1.2;
  const maxTextWidth = (width * settings.maxWidth) / 100;

  ctx.font = `${fontStyle} ${fontWeight} ${settings.fontSize}px "${settings.fontFamily}", sans-serif`;
  ctx.textBaseline = 'middle';

  const lines = wrapText(ctx, settings.text, maxTextWidth);
  const padding = settings.bgEnabled ? settings.bgPadding : 0;
  const metrics = getTextBlockMetrics(ctx, lines, settings.fontSize, lineHeight, padding);

  const anchorX = (width * settings.posX) / 100;
  const anchorY = (height * settings.posY) / 100;

  let blockX;
  if (settings.textAlign === 'left') {
    blockX = anchorX - metrics.width / 2;
  } else if (settings.textAlign === 'right') {
    blockX = anchorX + metrics.width / 2 - metrics.width;
  } else {
    blockX = anchorX - metrics.width / 2;
  }

  const blockY = anchorY - metrics.height / 2;

  if (settings.bgEnabled) {
    ctx.fillStyle = hexToRgba(settings.bgColor, settings.bgOpacity);
    ctx.fillRect(blockX, blockY, metrics.width, metrics.height);
  }

  ctx.fillStyle = settings.textColor;

  if (settings.shadowEnabled) {
    ctx.shadowColor = settings.shadowColor;
    ctx.shadowBlur = settings.shadowBlur;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = settings.shadowBlur / 4;
  } else {
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
  }

  const textStartY = blockY + padding + (settings.fontSize * lineHeight) / 2;

  lines.forEach((line, index) => {
    const lineY = textStartY + index * settings.fontSize * lineHeight;
    let lineX;

    if (settings.textAlign === 'left') {
      lineX = blockX + padding;
      ctx.textAlign = 'left';
    } else if (settings.textAlign === 'right') {
      lineX = blockX + metrics.width - padding;
      ctx.textAlign = 'right';
    } else {
      lineX = blockX + metrics.width / 2;
      ctx.textAlign = 'center';
    }

    ctx.fillText(line, lineX, lineY);
  });

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  els.previewMeta.textContent = `${width}×${height}px · ${lines.length} line${lines.length !== 1 ? 's' : ''}`;
}

function downloadImage() {
  if (!state.image) return;

  const link = document.createElement('a');
  link.download = `text-overlay-${Date.now()}.png`;
  link.href = els.canvas.toDataURL('image/png');
  link.click();
}

function updatePositionButtons() {
  const x = parseInt(els.posX.value, 10);
  const y = parseInt(els.posY.value, 10);

  els.positionGrid.querySelectorAll('.pos-btn').forEach((btn) => {
    const match = parseInt(btn.dataset.x, 10) === x && parseInt(btn.dataset.y, 10) === y;
    btn.classList.toggle('active', match);
  });
}

function setupDropzone() {
  els.dropzone.addEventListener('click', () => els.fileInput.click());
  els.browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    els.fileInput.click();
  });

  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files[0];
    if (file) {
      try {
        await setImage(file);
      } catch {
        // ignore invalid files
      }
      els.fileInput.value = '';
    }
  });

  els.dropzone.addEventListener('dragover', (e) => {
    e.preventDefault();
    els.dropzone.classList.add('dragover');
  });

  els.dropzone.addEventListener('dragleave', () => {
    els.dropzone.classList.remove('dragover');
  });

  els.dropzone.addEventListener('drop', async (e) => {
    e.preventDefault();
    els.dropzone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      try {
        await setImage(file);
      } catch {
        // ignore invalid files
      }
    }
  });

  els.removeImageBtn.addEventListener('click', clearImage);
}

function setupControls() {
  const inputs = [
    els.textContent, els.fontFamily, els.fontSize, els.bold, els.italic,
    els.textColor, els.textAlign, els.posX, els.posY, els.maxWidth,
    els.shadowEnabled, els.shadowBlur, els.shadowColor,
    els.bgEnabled, els.bgColor, els.bgOpacity, els.bgPadding,
  ];

  inputs.forEach((input) => {
    input.addEventListener('input', () => {
      updateLabels();
      updatePositionButtons();
      render();
    });
  });

  els.positionGrid.addEventListener('click', (e) => {
    const btn = e.target.closest('.pos-btn');
    if (!btn) return;

    els.posX.value = btn.dataset.x;
    els.posY.value = btn.dataset.y;
    updateLabels();
    updatePositionButtons();
    render();
  });

  els.downloadBtn.addEventListener('click', downloadImage);
  els.clearBtn.addEventListener('click', clearImage);
  window.addEventListener('resize', render);
}

updateLabels();
setupDropzone();
setupControls();
