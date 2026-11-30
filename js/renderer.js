/**
 * High-Resolution Strip Compositor and Exporter
 * Renders photos, filters, borders, text, stamps, and stickers onto export canvas.
 */

class StripRenderer {
  constructor() {
    this.frameSettings = {
      preset: 'white',
      color: '#FFFFFF',
      isGradient: false,
      gradientColors: ['#FFFFFF', '#F3F4F6'],
      padding: 32,          // độ dày viền ngoài
      gap: 20,              // khoảng cách giữa các ô ảnh
      cornerRadius: 12,     // độ bo tròn góc ảnh
      headerText: '✦ LIFE 4 CUTS ✦',
      footerText: 'KỶ NIỆM ĐẸP NHẤT 📸',
      showDate: true,
      customDate: StripRenderer.getLocalDateString(),
      fontFamily: 'sans',   // 'sans', 'serif', 'mono', 'cursive'
      textColor: '#1E293B',
      autoTextColor: true
    };

    this.framePresets = {
      white: { name: 'Trắng tinh khôi', bg: '#FFFFFF', text: '#1E293B' },
      black: { name: 'Đen tuyền cá tính', bg: '#18181B', text: '#FAFAFA' },
      pink: { name: 'Hồng pastel ngọt', bg: '#FFE4E6', text: '#881337' },
      cream: { name: 'Vàng bơ ấm áp', bg: '#FEF9C3', text: '#713F12' },
      lavender: { name: 'Tím Lavender', bg: '#EDE9FE', text: '#4C1D95' },
      mint: { name: 'Xanh bạc hà', bg: '#DCFCE7', text: '#14532D' },
      babyblue: { name: 'Xanh baby dịu', bg: '#E0F2FE', text: '#0C4A6E' },
      y2ksilver: {
        name: 'Bạc Y2K ánh kim',
        isGradient: true,
        colors: ['#F1F5F9', '#CBD5E1', '#94A3B8'],
        text: '#0F172A'
      },
      sunset: {
        name: 'Hoàng hôn đào',
        isGradient: true,
        colors: ['#FED7AA', '#FDBA74', '#F472B6'],
        text: '#4C0519'
      },
      cyber: {
        name: 'Tím Neon Cyber',
        isGradient: true,
        colors: ['#818CF8', '#C084FC', '#F472B6'],
        text: '#FFFFFF'
      }
    };
  }

  static getLocalDateString(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}.${m}.${d}`;
  }

  setFramePreset(presetId) {
    const preset = this.framePresets[presetId];
    if (!preset) return;
    this.frameSettings.preset = presetId;
    if (preset.isGradient) {
      this.frameSettings.isGradient = true;
      this.frameSettings.gradientColors = preset.colors;
    } else {
      this.frameSettings.isGradient = false;
      this.frameSettings.color = preset.bg;
    }
    if (this.frameSettings.autoTextColor) {
      this.frameSettings.textColor = preset.text;
    }
  }

  setCustomColor(hex) {
    this.frameSettings.preset = 'custom';
    this.frameSettings.isGradient = false;
    this.frameSettings.color = hex;
    if (this.frameSettings.autoTextColor) {
      this.frameSettings.textColor = this.getContrastColor(hex);
    }
  }

  getContrastColor(hexColor) {
    // Check luminance
    const hex = hexColor.replace('#', '');
    const r = parseInt(hex.substr(0, 2), 16) || 0;
    const g = parseInt(hex.substr(2, 2), 16) || 0;
    const b = parseInt(hex.substr(4, 2), 16) || 0;
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? '#18181B' : '#FFFFFF';
  }

  getFontFamilyString() {
    switch (this.frameSettings.fontFamily) {
      case 'serif':
        return '"Playfair Display", "Georgia", serif';
      case 'mono':
        return '"Courier New", "Consolas", monospace';
      case 'cursive':
        return '"Caveat", "Comic Sans MS", cursive, sans-serif';
      case 'sans':
      default:
        return '"Pretendard", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    }
  }

  /**
   * Calculate dimensions for export canvas based on active layout mode
   */
  /**
   * Calculate dimensions for export canvas based on active layout mode (Issue 2: Aspect Distortion Fix)
   */
  getCanvasDimensions(mode = '4-cut') {
    let cols = 1;
    let rows = 4;
    let width = 1200;

    switch (mode) {
      case '1-cut':
        cols = 1; rows = 1; width = 1200; break;
      case '3-cut':
        cols = 1; rows = 3; width = 1200; break;
      case '2x2':
        cols = 2; rows = 2; width = 2200; break;
      case '4-cut':
      default:
        cols = 1; rows = 4; width = 1200; break;
    }

    const baseDomWidth = mode === '2x2' ? 480 : (mode === '1-cut' ? 360 : 320);
    const scaleFactor = width / baseDomWidth;
    const padding = this.frameSettings.padding * scaleFactor;
    const gap = this.frameSettings.gap * scaleFactor;
    const headerHeight = (this.frameSettings.headerText ? (padding + 20 * scaleFactor + gap) : padding);
    const footerHeight = (padding + gap * 1.2 + ((this.frameSettings.footerText || this.frameSettings.showDate) ? 36 * scaleFactor : 0));

    const availableWidth = width - padding * 2 - (cols - 1) * gap;
    const slotWidth = availableWidth / cols;
    const slotHeight = slotWidth * (4 / 3); // exact 3:4 portrait ratio matching the preview!

    const height = Math.round(headerHeight + (rows * slotHeight) + ((rows - 1) * gap) + footerHeight);

    return {
      width,
      height,
      cols,
      rows,
      slotWidth,
      slotHeight,
      padding,
      gap,
      headerHeight,
      footerHeight,
      scaleFactor
    };
  }

  /**
   * Helper to load an image from dataURL asynchronously
   */
  loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });
  }

  /**
   * High-Resolution Composite Render:
   * Draws frame background, all photos with baked filters, typography, and stickers.
   */
  async renderHighResComposite(targetCanvas, cameraManager, filterManager, stickerManager) {
    // Issue 6: Ensure web fonts are completely loaded before rendering canvas text
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (e) {
        // continue
      }
    }

    const mode = cameraManager.currentMode;
    const layout = this.getCanvasDimensions(mode);
    const width = layout.width;

    // Đo trực tiếp khung preview đang hiển thị (WYSIWYG) để khớp 1:1 ảnh chụp & sticker trên mọi màn hình
    const domStrip = document.getElementById('interactive-strip');
    const domRect = (domStrip && domStrip.offsetWidth > 0 && domStrip.offsetHeight > 0)
      ? domStrip.getBoundingClientRect()
      : null;
    const exportScale = domRect ? (width / domRect.width) : layout.scaleFactor;
    const height = domRect ? Math.round(domRect.height * exportScale) : layout.height;
    const { cols, rows, slotWidth, slotHeight, padding, gap, headerHeight, footerHeight } = layout;

    targetCanvas.width = width;
    targetCanvas.height = height;
    const ctx = targetCanvas.getContext('2d');

    // 1. Draw Frame Background
    if (this.frameSettings.isGradient && this.frameSettings.gradientColors) {
      const grad = ctx.createLinearGradient(0, 0, width, height);
      const colsArr = this.frameSettings.gradientColors;
      colsArr.forEach((c, idx) => {
        grad.addColorStop(idx / (colsArr.length - 1), c);
      });
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = this.frameSettings.color;
    }
    ctx.fillRect(0, 0, width, height);

    // Subtle photobooth paper texture / vignette
    ctx.save();
    const paperGrad = ctx.createLinearGradient(0, 0, 0, height);
    paperGrad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
    paperGrad.addColorStop(1, 'rgba(0, 0, 0, 0.05)');
    ctx.fillStyle = paperGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    const cornerRadius = this.frameSettings.cornerRadius * exportScale;

    // 3. Draw Header Text
    if (this.frameSettings.headerText) {
      const headerEl = domRect ? document.getElementById('strip-header-text') : null;
      const headerRect = headerEl && headerEl.offsetHeight > 0 ? headerEl.getBoundingClientRect() : null;
      const headerY = headerRect
        ? ((headerRect.top + headerRect.height / 2 - domRect.top) * exportScale)
        : (headerHeight / 2 + padding * 0.4);
      const fontSize = domRect ? Math.round(14 * exportScale) : Math.round(28 * layout.scaleFactor);

      ctx.save();
      ctx.fillStyle = this.frameSettings.textColor;
      ctx.font = `bold ${fontSize}px ${this.getFontFamilyString()}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(3 * exportScale)}px`;
      ctx.fillText(this.frameSettings.headerText, width / 2, headerY);
      ctx.restore();
    }

    // 4. Render Photo Slots with Baked Filters
    const photos = cameraManager.capturedPhotos;
    const domSlotsWrap = domRect ? document.getElementById('strip-photos-container') : null;
    let photoIndex = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (photoIndex >= cameraManager.getRequiredSlots()) break;

        const domSlotEl = domSlotsWrap ? domSlotsWrap.children[photoIndex] : null;
        const slotRect = domSlotEl ? domSlotEl.getBoundingClientRect() : null;
        const x = slotRect ? ((slotRect.left - domRect.left) * exportScale) : (padding + c * (slotWidth + gap));
        const y = slotRect ? ((slotRect.top - domRect.top) * exportScale) : (headerHeight + r * (slotHeight + gap));
        const sW = slotRect ? (slotRect.width * exportScale) : slotWidth;
        const sH = slotRect ? (slotRect.height * exportScale) : slotHeight;
        const photoData = photos[photoIndex];

        ctx.save();
        if (cornerRadius > 0) {
          ctx.beginPath();
          ctx.roundRect(x, y, sW, sH, cornerRadius);
          ctx.clip();
        }

        if (photoData && photoData.dataUrl) {
          try {
            const img = await this.loadImage(photoData.dataUrl);
            const offscreen = document.createElement('canvas');
            offscreen.width = Math.round(sW);
            offscreen.height = Math.round(sH);
            const offCtx = offscreen.getContext('2d');

            filterManager.bakeToCanvas(
              offCtx,
              img,
              offscreen.width,
              offscreen.height,
              filterManager.currentPreset,
              filterManager.adjustments
            );

            ctx.drawImage(offscreen, x, y, sW, sH);
          } catch (err) {
            console.error('Error drawing photo slot:', err);
          }
        } else {
          ctx.fillStyle = '#F3F4F6';
          ctx.fillRect(x, y, sW, sH);
          ctx.fillStyle = '#9CA3AF';
          ctx.font = `${Math.round(13 * exportScale)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`Ô ảnh ${photoIndex + 1}`, x + sW / 2, y + sH / 2);
        }

        ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
        ctx.lineWidth = Math.max(1, exportScale);
        if (cornerRadius > 0) {
          ctx.beginPath();
          ctx.roundRect(x, y, sW, sH, cornerRadius);
          ctx.stroke();
        } else {
          ctx.strokeRect(x, y, sW, sH);
        }

        ctx.restore();
        photoIndex++;
      }
    }

    // 5. Draw Footer Text & Date Stamp
    ctx.save();
    ctx.fillStyle = this.frameSettings.textColor;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const footerCenterY = height - footerHeight / 2;
    const footerTitleEl = domRect ? document.getElementById('strip-footer-title') : null;
    const footerDateEl = domRect ? document.getElementById('strip-footer-date') : null;
    const titleRect = footerTitleEl && footerTitleEl.offsetHeight > 0 ? footerTitleEl.getBoundingClientRect() : null;
    const dateRect = footerDateEl && footerDateEl.offsetHeight > 0 ? footerDateEl.getBoundingClientRect() : null;

    if (this.frameSettings.footerText) {
      const titleY = titleRect
        ? ((titleRect.top + titleRect.height / 2 - domRect.top) * exportScale)
        : (this.frameSettings.showDate ? footerCenterY - 12 * exportScale : footerCenterY);
      ctx.font = `700 ${Math.round(13 * exportScale)}px ${this.getFontFamilyString()}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(2 * exportScale)}px`;
      ctx.fillText(this.frameSettings.footerText, width / 2, titleY);
    }
    if (this.frameSettings.showDate) {
      const dateY = dateRect
        ? ((dateRect.top + dateRect.height / 2 - domRect.top) * exportScale)
        : (this.frameSettings.footerText ? footerCenterY + 12 * exportScale : footerCenterY);
      const dateLabel = this.frameSettings.footerText
        ? `♡ ${this.frameSettings.customDate} ♡`
        : `✦ ${this.frameSettings.customDate} ✦`;
      ctx.font = `600 ${Math.round(11 * exportScale)}px ${this.getFontFamilyString()}`;
      if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(1 * exportScale)}px`;
      ctx.fillText(dateLabel, width / 2, dateY);
    }
    ctx.restore();

    // 6. Draw Stickers accurately positioned, rotated, and scaled with uniform scale
    if (stickerManager && stickerManager.stickers.length > 0) {
      await stickerManager.renderToCanvas(ctx, exportScale, exportScale);
    }

    return targetCanvas;
  }

  /**
   * Download the composite as a high-resolution PNG image
   */
  async downloadPNG(canvas, filename = 'photobooth-memories.png') {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) return resolve(false);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        resolve(true);
      }, 'image/png');
    });
  }

  /**
   * Copy the composite directly to clipboard
   */
  async copyToClipboard(canvas) {
    if (!navigator.clipboard || !window.ClipboardItem) {
      throw new Error('Clipboard API with ClipboardItem not supported on this browser.');
    }

    return new Promise((resolve, reject) => {
      canvas.toBlob(async (blob) => {
        if (!blob) return reject(new Error('Canvas blob generation failed.'));
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': blob })
          ]);
          resolve(true);
        } catch (err) {
          reject(err);
        }
      }, 'image/png');
    });
  }

  /**
   * Print strip formatted for 2x6 or 4x6 photo paper
   */
  printStrip(canvas) {
    const dataUrl = canvas.toDataURL('image/png');
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Please allow popups to print your photo strip.');
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>Print Photobooth Memories</title>
        <style>
          @page {
            size: auto;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 20px;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            background: #fff;
          }
          img {
            max-width: 90vw;
            max-height: 95vh;
            box-shadow: 0 4px 12px rgba(0,0,0,0.1);
          }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" onload="setTimeout(() => window.print(), 150)" />
      </body>
      </html>
    `);
    printWindow.document.close();
  }

  /**
   * Tạo tệp ảnh động GIF (Life4Cuts Motion GIF) tuần tự các ảnh chụp
   */
  async generateAnimatedGif(photos, filterId, adjustments, onProgress) {
    if (typeof window.gifshot === 'undefined') {
      throw new Error('Thư viện tạo GIF (gifshot) chưa được tải hoặc không có kết nối mạng.');
    }

    const validPhotos = photos.filter((p) => p && p.dataUrl);
    if (validPhotos.length === 0) {
      throw new Error('Chưa có ảnh nào được chụp để tạo ảnh động GIF.');
    }

    // Kích thước chuẩn cho frame GIF (480 x 640 - Tỷ lệ 3:4 chân dung chuẩn điện thoại)
    const gifW = 480;
    const gifH = 640;
    const padding = 24;
    const photoW = gifW - padding * 2;
    const photoH = photoW * (4 / 3);
    const renderW = photoW;
    const renderH = photoH - 60;
    const photoX = padding;
    const photoY = 40;
    const cornerR = this.frameSettings.cornerRadius ? Math.min(16, this.frameSettings.cornerRadius) : 8;

    const frameImages = [];

    // Tạo từng frame cho từng ảnh đã chụp
    for (let i = 0; i < validPhotos.length; i++) {
      const photo = validPhotos[i];
      const canvas = document.createElement('canvas');
      canvas.width = gifW;
      canvas.height = gifH;
      const ctx = canvas.getContext('2d');

      // 1. Nền thẻ ảnh (màu khung ảnh hoặc gradient hiện tại)
      if (this.frameSettings.isGradient && this.frameSettings.gradientColors && this.frameSettings.gradientColors.length > 1) {
        const grad = ctx.createLinearGradient(0, 0, 0, gifH);
        const cols = this.frameSettings.gradientColors;
        cols.forEach((c, idx) => grad.addColorStop(idx / (cols.length - 1), c));
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = this.frameSettings.color || '#FFFFFF';
      }
      ctx.fillRect(0, 0, gifW, gifH);

      // 2. Tải và vẽ ảnh chụp với bộ lọc đã chọn (dịch chuyển tọa độ photoX, photoY chính xác)
      const img = await this.loadImage(photo.dataUrl);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, renderW, renderH, cornerR);
      ctx.clip();
      ctx.translate(photoX, photoY);

      if (window.filterManager) {
        window.filterManager.bakeToCanvas(ctx, img, renderW, renderH, filterId, adjustments);
      } else {
        ctx.drawImage(img, 0, 0, renderW, renderH);
      }
      ctx.restore();

      // 3. Viền khung ảnh
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.08)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(photoX, photoY, renderW, renderH, cornerR);
      ctx.stroke();

      // 4. Chữ ghi chú và số thứ tự ảnh
      const fontFam = this.getFontFamilyString();
      ctx.fillStyle = this.frameSettings.textColor || '#1E293B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (this.frameSettings.headerText) {
        ctx.font = `700 13px ${fontFam}`;
        ctx.fillText(this.frameSettings.headerText, gifW / 2, 24);
      }

      ctx.font = `600 12px ${fontFam}`;
      const footerMsg = this.frameSettings.footerText || 'KỶ NIỆM ĐẸP NHẤT 📸';
      ctx.fillText(`${footerMsg} • (${i + 1}/${validPhotos.length})`, gifW / 2, gifH - 26);

      if (this.frameSettings.showDate && this.frameSettings.customDate) {
        ctx.font = `500 11px ${fontFam}`;
        ctx.fillText(`♡ ${this.frameSettings.customDate} ♡`, gifW / 2, gifH - 12);
      }

      frameImages.push(canvas.toDataURL('image/png'));
    }

    // 5. Gọi thư viện gifshot để mã hóa thành GIF động
    return new Promise((resolve, reject) => {
      window.gifshot.createGIF(
        {
          images: frameImages,
          gifWidth: gifW,
          gifHeight: gifH,
          interval: 0.55, // 0.55s mỗi pose ảnh
          numWorkers: 2,
          progressCallback: (captureProgress) => {
            if (onProgress) onProgress(captureProgress);
          }
        },
        (obj) => {
          if (!obj.error) {
            resolve(obj.image);
          } else {
            reject(new Error(obj.errorMsg || 'Không thể tạo tệp GIF.'));
          }
        }
      );
    });
  }
}

// Global instance
window.stripRenderer = new StripRenderer();
