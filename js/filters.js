/**
 * Filter definitions and Canvas baking pipeline
 * Ensures pixel-accurate filter application on both live preview and exported canvas.
 */

const FILTER_PRESETS = {
  normal: {
    id: 'normal',
    name: 'Gốc (Tự nhiên)',
    badge: 'Gốc',
    css: 'none',
    brightness: 100,
    contrast: 100,
    saturation: 100,
    sepia: 0,
    hueRotate: 0,
    blur: 0,
    grain: 0,
    bloom: 0,
    vignette: 0
  },
  vintage: {
    id: 'vintage',
    name: 'Cổ điển Retro 90s',
    badge: 'Retro',
    css: 'sepia(30%) contrast(110%) brightness(105%) saturate(120%) hue-rotate(-10deg)',
    brightness: 105,
    contrast: 110,
    saturation: 120,
    sepia: 30,
    hueRotate: -10,
    blur: 0,
    grain: 0.18,
    bloom: 0.1,
    vignette: 0.25
  },
  bw: {
    id: 'bw',
    name: 'Trắng đen nghệ thuật',
    badge: 'Trắng Đen',
    css: 'grayscale(100%) contrast(125%) brightness(105%)',
    brightness: 105,
    contrast: 125,
    saturation: 0,
    sepia: 0,
    hueRotate: 0,
    blur: 0,
    grain: 0.12,
    bloom: 0,
    vignette: 0.2
  },
  sepia: {
    id: 'sepia',
    name: 'Nâu Sepia hoài niệm',
    badge: 'Ấm áp',
    css: 'sepia(75%) contrast(105%) brightness(98%) saturate(110%)',
    brightness: 98,
    contrast: 105,
    saturation: 110,
    sepia: 75,
    hueRotate: 0,
    blur: 0,
    grain: 0.15,
    bloom: 0.05,
    vignette: 0.3
  },
  warmglow: {
    id: 'warmglow',
    name: 'Nắng ấm Peachy',
    badge: 'Rực rỡ',
    css: 'sepia(25%) saturate(135%) brightness(108%) contrast(105%) hue-rotate(-5deg)',
    brightness: 108,
    contrast: 105,
    saturation: 135,
    sepia: 25,
    hueRotate: -5,
    blur: 0,
    grain: 0.08,
    bloom: 0.15,
    vignette: 0.15
  },
  coolcyber: {
    id: 'coolcyber',
    name: 'Cyberpunk Y2K',
    badge: 'Y2K',
    css: 'saturate(140%) contrast(120%) hue-rotate(185deg) brightness(102%)',
    brightness: 102,
    contrast: 120,
    saturation: 140,
    sepia: 0,
    hueRotate: 185,
    blur: 0,
    grain: 0.1,
    bloom: 0.12,
    vignette: 0.2
  },
  filmgrain: {
    id: 'filmgrain',
    name: 'Hạt phim Analog 35mm',
    badge: 'Hạt Phim',
    css: 'contrast(115%) brightness(102%) saturate(110%) sepia(15%)',
    brightness: 102,
    contrast: 115,
    saturation: 110,
    sepia: 15,
    hueRotate: 0,
    blur: 0,
    grain: 0.35,
    bloom: 0.05,
    vignette: 0.35
  },
  softbloom: {
    id: 'softbloom',
    name: 'Mơ màng (Haru Film)',
    badge: 'Mơ Màng',
    css: 'brightness(112%) contrast(95%) saturate(115%)',
    brightness: 112,
    contrast: 95,
    saturation: 115,
    sepia: 10,
    hueRotate: 0,
    blur: 0,
    grain: 0.05,
    bloom: 0.35,
    vignette: 0.1
  },
  kblush: {
    id: 'kblush',
    name: 'Má hồng K-Beauty',
    badge: 'Life4Cut',
    css: 'saturate(125%) brightness(110%) contrast(102%) hue-rotate(-12deg) sepia(12%)',
    brightness: 110,
    contrast: 102,
    saturation: 125,
    sepia: 12,
    hueRotate: -12,
    blur: 0,
    grain: 0.05,
    bloom: 0.2,
    vignette: 0.1
  },
  noir: {
    id: 'noir',
    name: 'Điện ảnh Noir',
    badge: 'Kịch Tính',
    css: 'grayscale(100%) contrast(160%) brightness(95%)',
    brightness: 95,
    contrast: 160,
    saturation: 0,
    sepia: 0,
    hueRotate: 0,
    blur: 0,
    grain: 0.22,
    bloom: 0,
    vignette: 0.45
  }
};

class FilterManager {
  constructor() {
    this.currentPreset = 'normal';
    this.adjustments = {
      brightness: 100, // 50 - 150
      contrast: 100,   // 50 - 150
      saturation: 100, // 0 - 200
      warmth: 0,       // -50 (cool) to +50 (warm)
      grain: 0,        // 0 - 100
      bloom: 0,        // 0 - 100
      vignette: 0      // 0 - 100
    };
    this.noiseCanvas = null;
    this.initNoiseCanvas();
  }

  // Pre-generate a seamless film grain noise pattern
  initNoiseCanvas(size = 256) {
    this.noiseCanvas = document.createElement('canvas');
    this.noiseCanvas.width = size;
    this.noiseCanvas.height = size;
    const ctx = this.noiseCanvas.getContext('2d');
    const imgData = ctx.createImageData(size, size);
    const data = imgData.data;

    for (let i = 0; i < data.length; i += 4) {
      const val = Math.floor(Math.random() * 255);
      data[i] = val;     // R
      data[i + 1] = val; // G
      data[i + 2] = val; // B
      data[i + 3] = 40;  // Alpha
    }
    ctx.putImageData(imgData, 0, 0);
  }

  getPreset(presetId) {
    return FILTER_PRESETS[presetId] || FILTER_PRESETS.normal;
  }

  /**
   * Builds the comprehensive CSS filter string from the active preset + fine-tune adjustments
   */
  buildFilterCss(presetId = this.currentPreset, customAdj = null) {
    const preset = this.getPreset(presetId);
    const adj = customAdj || this.adjustments;

    // Calculate effective values
    const effectiveBrightness = (preset.brightness / 100) * (adj.brightness / 100);
    const effectiveContrast = (preset.contrast / 100) * (adj.contrast / 100);
    const effectiveSaturation = (preset.saturation / 100) * (adj.saturation / 100);

    // Warmth adjustment: maps to sepia and hue-rotate
    let sepiaVal = preset.sepia;
    let hueVal = preset.hueRotate;

    if (adj.warmth > 0) {
      sepiaVal += adj.warmth * 0.4; // warmer
      hueVal -= adj.warmth * 0.2;
    } else if (adj.warmth < 0) {
      hueVal += Math.abs(adj.warmth) * 1.5; // cooler (cyan/blue shift)
    }

    const filters = [];

    if (preset.id === 'bw' || preset.id === 'noir') {
      filters.push('grayscale(100%)');
    }

    if (sepiaVal > 0) {
      filters.push(`sepia(${Math.min(100, Math.max(0, sepiaVal))}%)`);
    }

    filters.push(`brightness(${effectiveBrightness.toFixed(2)})`);
    filters.push(`contrast(${effectiveContrast.toFixed(2)})`);
    filters.push(`saturate(${effectiveSaturation.toFixed(2)})`);

    if (hueVal !== 0) {
      filters.push(`hue-rotate(${hueVal.toFixed(1)}deg)`);
    }

    return filters.join(' ');
  }

  /**
   * Accurately bakes the filter, grain, bloom, and vignette onto a target 2D canvas context.
   * Works on both live preview elements and final high-res export render!
   */
  bakeToCanvas(ctx, sourceImageOrCanvas, targetWidth, targetHeight, presetId = this.currentPreset, customAdj = null) {
    const preset = this.getPreset(presetId);
    const adj = customAdj || this.adjustments;

    // Issue 3 Fix: Compute object-fit: cover source rectangle so uploaded photos never stretch
    const sWidth = sourceImageOrCanvas.naturalWidth || sourceImageOrCanvas.videoWidth || sourceImageOrCanvas.width || targetWidth;
    const sHeight = sourceImageOrCanvas.naturalHeight || sourceImageOrCanvas.videoHeight || sourceImageOrCanvas.height || targetHeight;

    const sourceAspect = sWidth / sHeight;
    const targetAspect = targetWidth / targetHeight;
    let sx = 0, sy = 0, sw = sWidth, sh = sHeight;

    if (sourceAspect > targetAspect) {
      sw = sHeight * targetAspect;
      sx = (sWidth - sw) / 2;
    } else {
      sh = sWidth / targetAspect;
      sy = (sHeight - sh) / 2;
    }

    // 1. Draw base photo with CSS filter string applied via ctx.filter
    const filterString = this.buildFilterCss(presetId, customAdj);
    ctx.save();
    ctx.filter = filterString;
    ctx.drawImage(sourceImageOrCanvas, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
    ctx.restore();

    // 2. Soft Bloom / Dreamy glow effect
    const bloomAmount = Math.max(preset.bloom, (adj.bloom || 0) / 100);
    if (bloomAmount > 0.05) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.6, bloomAmount * 1.2);
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = `blur(${Math.max(4, Math.round(targetWidth * 0.015))}px) brightness(1.2)`;
      ctx.drawImage(sourceImageOrCanvas, sx, sy, sw, sh, 0, 0, targetWidth, targetHeight);
      ctx.restore();
    }

    // 3. Film Grain application
    const grainAmount = Math.max(preset.grain, (adj.grain || 0) / 100);
    if (grainAmount > 0.05 && this.noiseCanvas) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.5, grainAmount * 0.9);
      ctx.globalCompositeOperation = 'overlay';

      const pattern = ctx.createPattern(this.noiseCanvas, 'repeat');
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }
      ctx.restore();
    }

    // 4. Subtle Vignette
    const vignetteAmount = Math.max(preset.vignette, (adj.vignette || 0) / 100);
    if (vignetteAmount > 0.05) {
      ctx.save();
      const centerX = targetWidth / 2;
      const centerY = targetHeight / 2;
      const radius = Math.sqrt(centerX * centerX + centerY * centerY);

      const grad = ctx.createRadialGradient(
        centerX, centerY, radius * 0.45,
        centerX, centerY, radius
      );
      grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
      grad.addColorStop(1, `rgba(0, 0, 0, ${vignetteAmount * 0.85})`);

      ctx.fillStyle = grad;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillRect(0, 0, targetWidth, targetHeight);
      ctx.restore();
    }
  }
}

// Global instance
window.filterManager = new FilterManager();
