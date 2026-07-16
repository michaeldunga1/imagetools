const fs = require('fs');
const path = require('path');

const PUBLIC = path.join(__dirname, '..', 'public');

function toolPage({ id, title, icon, tagline, panels, multi = false }) {
  const upload = multi ? `
          <div class="dropzone" id="dropzone">
            <input type="file" id="fileInput" accept="image/*" multiple hidden>
            <div class="dropzone-content">
              <span class="dropzone-icon">+</span>
              <p>Drop images or <button type="button" class="link-btn" id="browseBtn">browse</button></p>
            </div>
          </div>
          <div class="image-list" id="imageList"></div>` : `
          <div class="dropzone" id="dropzone">
            <input type="file" id="fileInput" accept="image/*" hidden>
            <div class="dropzone-content">
              <span class="dropzone-icon">+</span>
              <p>Drop an image or <button type="button" class="link-btn" id="browseBtn">browse</button></p>
            </div>
          </div>
          <div class="image-thumb" id="imageThumb" hidden>
            <img id="thumbImg" alt="">
            <button type="button" class="image-item-remove" id="removeImageBtn" aria-label="Remove">×</button>
          </div>`;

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
    <nav class="app-nav" id="appNav"></nav>
    <header class="header">
      <div class="logo"><span class="logo-icon">${icon}</span><h1>${title}</h1></div>
      <p class="tagline">${tagline}</p>
    </header>
    <main class="workspace">
      <aside class="sidebar">
        <section class="panel"><h2>${multi ? 'Images' : 'Image'}</h2>${upload}</section>
        ${panels}
        <div class="actions">
          <button type="button" class="btn btn-secondary" id="clearBtn" disabled>Clear</button>
          <button type="button" class="btn btn-primary" id="downloadBtn" disabled>${multi && id === 'split' ? 'Download tiles' : 'Download'}</button>
        </div>
      </aside>
      <section class="preview-area">
        <div class="preview-header"><h2>Preview</h2><span class="preview-meta" id="previewMeta">Upload an image to begin</span></div>
        <div class="preview-frame"><div class="preview-empty" id="previewEmpty"><span class="preview-empty-icon">${icon}</span><p>Preview will appear here</p></div><canvas id="canvas" hidden></canvas><div id="tileDownloads" class="tile-downloads" hidden></div></div>
      </section>
    </main>
  </div>
  <script src="/shared/tools.js"></script>
  <script src="/shared/utils.js"></script>
  <script src="/shared/effects.js"></script>
  <script src="/shared/single.js"></script>
  <script src="/shared/nav.js"></script>
  <script>initNav('${id}');</script>
  <script src="app.js"></script>
</body>
</html>`;
}

function panel(title, content) {
  return `<section class="panel"><h2>${title}</h2>${content}</section>`;
}

function row(label, input) {
  return `<div class="control-row"><label>${label}</label>${input}</div>`;
}

const pages = {
  resize: toolPage({
    id: 'resize', title: 'Resize', icon: '↔', tagline: 'Change image dimensions',
    panels: panel('Dimensions', `
      ${row('Width (px)', '<input type="number" id="width" min="1" max="8000" value="800">')}
      ${row('Height (px)', '<input type="number" id="height" min="1" max="8000" value="600">')}
      <label class="checkbox-label"><input type="checkbox" id="lockRatio" checked> Lock aspect ratio</label>`),
  }),
  crop: toolPage({
    id: 'crop', title: 'Crop', icon: '⌗', tagline: 'Crop to area or aspect ratio',
    panels: panel('Crop area', `
      ${row('Preset', `<select id="preset"><option value="free">Free</option><option value="1:1">Square 1:1</option><option value="4:3">4:3</option><option value="16:9">16:9</option><option value="3:2">3:2</option><option value="9:16">9:16 Story</option></select>`)}
      ${row('Left %', '<input type="range" id="cropL" min="0" max="90" value="10">')}
      ${row('Top %', '<input type="range" id="cropT" min="0" max="90" value="10">')}
      ${row('Width %', '<input type="range" id="cropW" min="10" max="100" value="80">')}
      ${row('Height %', '<input type="range" id="cropH" min="10" max="100" value="80">')}`),
  }),
  rotate: toolPage({
    id: 'rotate', title: 'Rotate & Flip', icon: '↻', tagline: 'Rotate and mirror images',
    panels: panel('Transform', `
      <div class="btn-row">${['90° CW', '180°', '90° CCW'].map((l, i) => `<button type="button" class="btn btn-secondary btn-sm" data-rot="${[90,180,270][i]}">${l}</button>`).join('')}</div>
      <div class="btn-row"><button type="button" class="btn btn-secondary btn-sm" data-flip="h">Flip horizontal</button><button type="button" class="btn btn-secondary btn-sm" data-flip="v">Flip vertical</button></div>
      ${row('Custom angle', '<input type="range" id="angle" min="0" max="360" value="0">')}`),
  }),
  round: toolPage({
    id: 'round', title: 'Round Corners', icon: '◗', tagline: 'Add rounded corners',
    panels: panel('Corners', `
      ${row('Radius', '<input type="range" id="radius" min="0" max="200" value="24">')}
      ${row('Background', '<input type="color" id="bg" value="#ffffff">')}`),
  }),
  merge: toolPage({
    id: 'merge', title: 'Merge Images', icon: '⫘', tagline: 'Combine images side by side or stacked', multi: true,
    panels: panel('Layout', `
      ${row('Direction', '<select id="direction"><option value="h">Horizontal</option><option value="v">Vertical</option></select>')}
      ${row('Gap', '<input type="range" id="gap" min="0" max="60" value="8">')}
      ${row('Background', '<input type="color" id="bg" value="#ffffff">')}`),
  }),
  split: toolPage({
    id: 'split', title: 'Split Image', icon: '⊟', tagline: 'Split into equal tiles',
    panels: panel('Grid', `
      ${row('Columns', '<input type="number" id="cols" min="1" max="10" value="2">')}
      ${row('Rows', '<input type="number" id="rows" min="1" max="10" value="2">')}`),
  }),
  meme: toolPage({
    id: 'meme', title: 'Meme Maker', icon: '☺', tagline: 'Classic top and bottom meme text',
    panels: panel('Meme text', `
      ${row('Top text', '<input type="text" id="topText" placeholder="TOP TEXT">')}
      ${row('Bottom text', '<input type="text" id="bottomText" placeholder="BOTTOM TEXT">')}
      ${row('Font size', '<input type="range" id="fontSize" min="16" max="120" value="48">')}`),
  }),
  watermark: toolPage({
    id: 'watermark', title: 'Watermark', icon: '◎', tagline: 'Add text watermarks',
    panels: panel('Watermark', `
      ${row('Text', '<input type="text" id="wmText" value="© Watermark">')}
      ${row('Opacity', '<input type="range" id="opacity" min="5" max="100" value="30">')}
      ${row('Size', '<input type="range" id="size" min="12" max="120" value="36">')}
      ${row('Style', '<select id="style"><option value="single">Single center</option><option value="repeat">Repeating diagonal</option><option value="corner">Bottom right</option></select>')}`),
  }),
  border: toolPage({
    id: 'border', title: 'Border & Frame', icon: '▢', tagline: 'Add borders and padding',
    panels: panel('Frame', `
      ${row('Border width', '<input type="range" id="borderW" min="0" max="80" value="12">')}
      ${row('Padding', '<input type="range" id="padding" min="0" max="80" value="0">')}
      ${row('Color', '<input type="color" id="color" value="#c45c26">')}`),
  }),
  adjust: toolPage({
    id: 'adjust', title: 'Adjust Colors', icon: '☀', tagline: 'Brightness, contrast, saturation, hue',
    panels: panel('Adjustments', `
      ${row('Brightness', '<input type="range" id="brightness" min="-100" max="100" value="0">')}
      ${row('Contrast', '<input type="range" id="contrast" min="-100" max="100" value="0">')}
      ${row('Saturation', '<input type="range" id="saturation" min="-100" max="100" value="0">')}
      ${row('Hue', '<input type="range" id="hue" min="0" max="360" value="0">')}
      ${row('Exposure', '<input type="range" id="exposure" min="-100" max="100" value="0">')}`),
  }),
  filters: toolPage({
    id: 'filters', title: 'Photo Filters', icon: '◐', tagline: 'One-click photo filter presets',
    panels: panel('Preset', `
      ${row('Filter', `<select id="filter"><option value="none">None</option><option value="grayscale">Grayscale</option><option value="sepia">Sepia</option><option value="invert">Invert</option><option value="vintage">Vintage</option><option value="warm">Warm</option><option value="cool">Cool</option><option value="dramatic">Dramatic</option><option value="fade">Fade</option></select>`)}
      ${row('Intensity', '<input type="range" id="intensity" min="0" max="100" value="100">')}`),
  }),
  blur: toolPage({
    id: 'blur', title: 'Blur', icon: '∿', tagline: 'Gaussian blur effect',
    panels: panel('Blur', `${row('Amount', '<input type="range" id="amount" min="0" max="30" value="5">')}`),
  }),
  sharpen: toolPage({
    id: 'sharpen', title: 'Sharpen', icon: '◈', tagline: 'Enhance image sharpness',
    panels: panel('Sharpen', `${row('Amount', '<input type="range" id="amount" min="0" max="100" value="50">')}`),
  }),
  pixelate: toolPage({
    id: 'pixelate', title: 'Pixelate', icon: '▦', tagline: 'Mosaic pixel effect',
    panels: panel('Pixelate', `${row('Block size', '<input type="range" id="block" min="2" max="50" value="12">')}`),
  }),
  vignette: toolPage({
    id: 'vignette', title: 'Vignette', icon: '◉', tagline: 'Darkened edge effect',
    panels: panel('Vignette', `
      ${row('Strength', '<input type="range" id="strength" min="0" max="100" value="50">')}
      ${row('Size', '<input type="range" id="size" min="20" max="90" value="60">')}`),
  }),
  tint: toolPage({
    id: 'tint', title: 'Color Tint', icon: '◑', tagline: 'Overlay a color tint',
    panels: panel('Tint', `
      ${row('Color', '<input type="color" id="color" value="#c45c26">')}
      ${row('Strength', '<input type="range" id="strength" min="0" max="100" value="40">')}`),
  }),
  duotone: toolPage({
    id: 'duotone', title: 'Duotone', icon: '◒', tagline: 'Two-color duotone effect',
    panels: panel('Colors', `
      ${row('Shadow', '<input type="color" id="shadow" value="#1a1714">')}
      ${row('Highlight', '<input type="color" id="highlight" value="#c45c26">')}
      ${row('Intensity', '<input type="range" id="intensity" min="0" max="100" value="100">')}`),
  }),
  posterize: toolPage({
    id: 'posterize', title: 'Posterize', icon: '▤', tagline: 'Reduce color levels',
    panels: panel('Levels', `${row('Color levels', '<input type="range" id="levels" min="2" max="32" value="6">')}`),
  }),
  noise: toolPage({
    id: 'noise', title: 'Film Grain', icon: '⁘', tagline: 'Add film grain noise',
    panels: panel('Grain', `
      ${row('Amount', '<input type="range" id="amount" min="0" max="100" value="25">')}
      ${row('Size', '<input type="range" id="size" min="1" max="5" value="1">')}`),
  }),
  compress: toolPage({
    id: 'compress', title: 'Compress', icon: '↓', tagline: 'Reduce file size',
    panels: panel('Output', `
      ${row('Format', '<select id="format"><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select>')}
      ${row('Quality', '<input type="range" id="quality" min="10" max="100" value="80">')}
      <p class="hint" id="sizeHint">Estimated size: —</p>`),
  }),
  convert: toolPage({
    id: 'convert', title: 'Convert Format', icon: '⇄', tagline: 'Convert between PNG, JPEG, WebP',
    panels: panel('Format', `
      ${row('Output', '<select id="format"><option value="image/png">PNG</option><option value="image/jpeg">JPEG</option><option value="image/webp">WebP</option></select>')}
      ${row('Quality', '<input type="range" id="quality" min="10" max="100" value="92">')}
      <p class="hint" id="formatHint">PNG is lossless; JPEG/WebP use quality setting.</p>`),
  }),
};

for (const [id, html] of Object.entries(pages)) {
  const dir = path.join(PUBLIC, id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
}

console.log(`Generated ${Object.keys(pages).length} tool pages`);
