window.Effects = {
  getPixels(ctx, w, h) {
    return ctx.getImageData(0, 0, w, h);
  },

  putPixels(ctx, data) {
    ctx.putImageData(data, 0, 0);
  },

  clonePixels(data) {
    return new ImageData(new Uint8ClampedArray(data.data), data.width, data.height);
  },

  drawSource(ctx, img, w, h) {
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
  },

  adjust(data, { brightness = 0, contrast = 0, saturation = 0, hue = 0, exposure = 0 }) {
    const d = data.data;
    const br = brightness * 2.55;
    const exp = Math.pow(2, exposure / 50);
    const sat = 1 + saturation / 100;
    const ct = (contrast + 100) / 100;
    const hueRad = (hue * Math.PI) / 180;

    for (let i = 0; i < d.length; i += 4) {
      let r = d[i];
      let g = d[i + 1];
      let b = d[i + 2];

      r = IT.clamp(((r - 128) * ct + 128) + br, 0, 255);
      g = IT.clamp(((g - 128) * ct + 128) + br, 0, 255);
      b = IT.clamp(((b - 128) * ct + 128) + br, 0, 255);

      r = IT.clamp(r * exp, 0, 255);
      g = IT.clamp(g * exp, 0, 255);
      b = IT.clamp(b * exp, 0, 255);

      if (sat !== 1 || hue !== 0) {
        const hsl = Effects.rgbToHsl(r, g, b);
        hsl[1] = IT.clamp(hsl[1] * sat, 0, 1);
        hsl[0] = (hsl[0] + hue / 360) % 1;
        const rgb = Effects.hslToRgb(hsl[0], hsl[1], hsl[2]);
        r = rgb[0]; g = rgb[1]; b = rgb[2];
      }

      d[i] = r;
      d[i + 1] = g;
      d[i + 2] = b;
    }
    return data;
  },

  rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0;
    let s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        default: h = ((r - g) / d + 4) / 6;
      }
    }
    return [h, s, l];
  },

  hslToRgb(h, s, l) {
    if (s === 0) {
      const v = Math.round(l * 255);
      return [v, v, v];
    }
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue2rgb = (t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    return [
      Math.round(hue2rgb(h + 1 / 3) * 255),
      Math.round(hue2rgb(h) * 255),
      Math.round(hue2rgb(h - 1 / 3) * 255),
    ];
  },

  grayscale(data, amount = 1) {
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const gray = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      d[i] = d[i] + (gray - d[i]) * amount;
      d[i + 1] = d[i + 1] + (gray - d[i + 1]) * amount;
      d[i + 2] = d[i + 2] + (gray - d[i + 2]) * amount;
    }
    return data;
  },

  sepia(data, amount = 1) {
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const sr = IT.clamp(r * 0.393 + g * 0.769 + b * 0.189, 0, 255);
      const sg = IT.clamp(r * 0.349 + g * 0.686 + b * 0.168, 0, 255);
      const sb = IT.clamp(r * 0.272 + g * 0.534 + b * 0.131, 0, 255);
      d[i] = r + (sr - r) * amount;
      d[i + 1] = g + (sg - g) * amount;
      d[i + 2] = b + (sb - b) * amount;
    }
    return data;
  },

  invert(data, amount = 1) {
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      d[i] = d[i] + (255 - 2 * d[i]) * amount;
      d[i + 1] = d[i + 1] + (255 - 2 * d[i + 1]) * amount;
      d[i + 2] = d[i + 2] + (255 - 2 * d[i + 2]) * amount;
    }
    return data;
  },

  posterize(data, levels) {
    const d = data.data;
    const step = 255 / (levels - 1);
    for (let i = 0; i < d.length; i += 4) {
      d[i] = Math.round(d[i] / step) * step;
      d[i + 1] = Math.round(d[i + 1] / step) * step;
      d[i + 2] = Math.round(d[i + 2] / step) * step;
    }
    return data;
  },

  noise(data, amount, size) {
    const d = data.data;
    const a = amount / 100 * 80;
    for (let y = 0; y < data.height; y += size) {
      for (let x = 0; x < data.width; x += size) {
        const n = (Math.random() - 0.5) * a;
        for (let dy = 0; dy < size && y + dy < data.height; dy++) {
          for (let dx = 0; dx < size && x + dx < data.width; dx++) {
            const i = ((y + dy) * data.width + (x + dx)) * 4;
            d[i] = IT.clamp(d[i] + n, 0, 255);
            d[i + 1] = IT.clamp(d[i + 1] + n, 0, 255);
            d[i + 2] = IT.clamp(d[i + 2] + n, 0, 255);
          }
        }
      }
    }
    return data;
  },

  duotone(data, shadow, highlight, amount) {
    const s = Effects.hexRgb(shadow);
    const h = Effects.hexRgb(highlight);
    const d = data.data;
    for (let i = 0; i < d.length; i += 4) {
      const gray = (0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) / 255;
      const r = s[0] + (h[0] - s[0]) * gray;
      const g = s[1] + (h[1] - s[1]) * gray;
      const b = s[2] + (h[2] - s[2]) * gray;
      d[i] = d[i] + (r - d[i]) * amount;
      d[i + 1] = d[i + 1] + (g - d[i + 1]) * amount;
      d[i + 2] = d[i + 2] + (b - d[i + 2]) * amount;
    }
    return data;
  },

  hexRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  },

  sharpen(ctx, w, h, amount) {
    const data = Effects.getPixels(ctx, w, h);
    const src = new Uint8ClampedArray(data.data);
    const out = data.data;
    const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];
    const str = amount / 100;
    for (let y = 1; y < h - 1; y++) {
      for (let x = 1; x < w - 1; x++) {
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          let ki = 0;
          for (let ky = -1; ky <= 1; ky++) {
            for (let kx = -1; kx <= 1; kx++) {
              const idx = ((y + ky) * w + (x + kx)) * 4 + c;
              sum += src[idx] * kernel[ki++];
            }
          }
          const i = (y * w + x) * 4 + c;
          out[i] = IT.clamp(src[i] + (sum - src[i]) * str, 0, 255);
        }
      }
    }
    Effects.putPixels(ctx, data);
  },

  pixelate(ctx, img, w, h, block) {
    const small = Math.max(1, Math.ceil(w / block));
    const smallH = Math.max(1, Math.ceil(h / block));
    const tmp = document.createElement('canvas');
    tmp.width = small;
    tmp.height = smallH;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, 0, 0, small, smallH);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, small, smallH, 0, 0, w, h);
    ctx.imageSmoothingEnabled = true;
  },

  vignette(ctx, w, h, strength, size) {
    const grd = ctx.createRadialGradient(w / 2, h / 2, w * size / 200, w / 2, h / 2, w * 0.7);
    grd.addColorStop(0, `rgba(0,0,0,0)`);
    grd.addColorStop(1, `rgba(0,0,0,${strength / 100})`);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);
  },

  tint(ctx, w, h, color, strength) {
    ctx.fillStyle = IT.hexToRgba(color, strength / 100);
    ctx.fillRect(0, 0, w, h);
  },

  applyFilter(data, name, intensity) {
    const t = intensity / 100;
    const copy = Effects.clonePixels(data);
    switch (name) {
      case 'grayscale': return Effects.grayscale(copy, t);
      case 'sepia': return Effects.sepia(copy, t);
      case 'invert': return Effects.invert(copy, t);
      case 'vintage':
        Effects.sepia(copy, t);
        Effects.adjust(copy, { contrast: 15 * t, saturation: -20 * t, exposure: -5 * t });
        return copy;
      case 'warm':
        Effects.adjust(copy, { saturation: 20 * t, hue: 15 * t, brightness: 5 * t });
        return copy;
      case 'cool':
        Effects.adjust(copy, { saturation: 10 * t, hue: -20 * t, brightness: -5 * t });
        return copy;
      case 'dramatic':
        Effects.adjust(copy, { contrast: 40 * t, saturation: 15 * t, exposure: -10 * t });
        return copy;
      case 'fade':
        Effects.grayscale(copy, 0.3 * t);
        Effects.adjust(copy, { contrast: -20 * t, brightness: 15 * t, saturation: -30 * t });
        return copy;
      default: return data;
    }
  },
};
