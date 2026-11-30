/**
 * Bộ Trang Điểm Ảo OpenMakeup SDK (OpenMakeup Virtual Beauty & Cosmetics Engine)
 * Lấy cảm hứng và tương thích kiến trúc OpenMakeupSDK (ehsanwwe/OpenMakeupSDK).
 * Chạy 100% Client-Side trên nền tảng MediaPipe FaceMesh (468 landmarks 3D).
 * Tính năng:
 *   💄 Son môi ảo (Lipstick): Tự động nắn viền môi 3D, hỗ trợ đa dạng màu son và hiệu ứng bóng Glossy / Lì Matte.
 *   🌸 Phấn má hồng (Blush): Đánh má hồng đào tự nhiên bám gò má hai bên.
 *   ✨ Kem nền mịn da (Foundation & Tone-up): Làm sáng hồng và mịn da tự nhiên.
 *   👁️ Kẻ mắt (Eyeliner): Nhấn viền mí mắt trên sắc sảo.
 */

class OpenMakeupManager {
  constructor() {
    this.enabled = false;

    // Cấu hình Son môi (Lipstick)
    this.lipstick = {
      enabled: false,
      color: '#DC2626', // Mặc định Đỏ Ruby
      opacity: 0.65,
      finish: 'glossy' // 'glossy' hoặc 'matte'
    };

    // Cấu hình Phấn má hồng (Blush)
    this.blush = {
      enabled: false,
      color: '#FB7185', // Mặc định Hồng Đào
      opacity: 0.40
    };

    // Cấu hình Kem nền mịn da (Foundation)
    this.foundation = {
      enabled: false,
      opacity: 0.35
    };

    // Cấu hình Kẻ mắt (Eyeliner)
    this.eyeliner = {
      enabled: false,
      color: '#18181B',
      opacity: 0.70
    };

    // Các mốc giải phẫu MediaPipe FaceMesh
    // Môi ngoài trên
    this.upperLipOuter = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291];
    // Môi ngoài dưới
    this.lowerLipOuter = [291, 375, 321, 405, 314, 17, 84, 181, 91, 146, 61];
    // Môi trong trên (lỗ miệng)
    this.upperLipInner = [78, 191, 80, 81, 82, 13, 312, 311, 310, 415, 308];
    // Môi trong dưới (lỗ miệng)
    this.lowerLipInner = [308, 324, 318, 402, 317, 14, 87, 178, 88, 95, 78];

    // Mí mắt trên
    this.leftUpperLash = [33, 246, 161, 160, 159, 158, 157, 173, 133];
    this.rightUpperLash = [362, 398, 384, 385, 386, 387, 388, 466, 263];

    // Gò má
    this.leftCheekCenter = 50;
    this.rightCheekCenter = 280;

    // Viền khuôn mặt để giới hạn lớp kem nền chỉ phủ lên da mặt
    this.faceOval = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];

    this.restoreSettings();
  }

  restoreSettings() {
    try {
      const saved = localStorage.getItem('photobooth_openmakeup_config');
      if (saved) {
        const cfg = JSON.parse(saved);
        if (cfg.enabled !== undefined) this.enabled = cfg.enabled;
        if (cfg.lipstick) Object.assign(this.lipstick, cfg.lipstick);
        if (cfg.blush) Object.assign(this.blush, cfg.blush);
        if (cfg.foundation) Object.assign(this.foundation, cfg.foundation);
        if (cfg.eyeliner) Object.assign(this.eyeliner, cfg.eyeliner);
      }
    } catch (e) {
      console.warn('Lỗi đọc cấu hình OpenMakeup:', e);
    }
  }

  saveSettings() {
    try {
      const cfg = {
        enabled: this.enabled,
        lipstick: this.lipstick,
        blush: this.blush,
        foundation: this.foundation,
        eyeliner: this.eyeliner
      };
      localStorage.setItem('photobooth_openmakeup_config', JSON.stringify(cfg));
    } catch (e) {
      console.warn('Lỗi lưu cấu hình OpenMakeup:', e);
    }
  }

  updateMasterState() {
    this.enabled = (
      this.lipstick.enabled ||
      this.blush.enabled ||
      this.foundation.enabled ||
      this.eyeliner.enabled
    );
    this.saveSettings();
  }

  resetAll() {
    this.enabled = false;
    this.lipstick.enabled = false;
    this.blush.enabled = false;
    this.foundation.enabled = false;
    this.eyeliner.enabled = false;
    this.saveSettings();
  }

  applyPreset(presetName) {
    if (presetName === 'k-beauty') {
      this.enabled = true;
      this.lipstick = { enabled: true, color: '#FB7185', opacity: 0.60, finish: 'glossy' };
      this.blush = { enabled: true, color: '#FB7185', opacity: 0.40 };
      this.foundation = { enabled: true, opacity: 0.35 };
      this.eyeliner = { enabled: true, color: '#18181B', opacity: 0.50 };
    } else if (presetName === 'ruby') {
      this.enabled = true;
      this.lipstick = { enabled: true, color: '#DC2626', opacity: 0.80, finish: 'glossy' };
      this.blush = { enabled: true, color: '#E11D48', opacity: 0.45 };
      this.foundation = { enabled: true, opacity: 0.35 };
      this.eyeliner = { enabled: true, color: '#18181B', opacity: 0.75 };
    } else if (presetName === 'peach') {
      this.enabled = true;
      this.lipstick = { enabled: true, color: '#F97316', opacity: 0.65, finish: 'matte' };
      this.blush = { enabled: true, color: '#FB923C', opacity: 0.45 };
      this.foundation = { enabled: true, opacity: 0.30 };
      this.eyeliner = { enabled: false, color: '#18181B', opacity: 0.50 };
    } else if (presetName === 'none') {
      this.resetAll();
    }
    this.saveSettings();
  }

  hasAnyActiveEffect() {
    return this.enabled && (
      this.lipstick.enabled ||
      this.blush.enabled ||
      this.foundation.enabled ||
      this.eyeliner.enabled
    );
  }

  /**
   * Vẽ toàn bộ các lớp trang điểm ảo lên Canvas mục tiêu
   */
  renderMakeup(ctx, landmarks, width, height, isMirrored, mappingOpts = {}) {
    if (!this.hasAnyActiveEffect()) return;
    if (!landmarks || landmarks.length < 468) return;

    // Helper chuyển đổi tọa độ điểm mốc sang pixel canvas
    let getPoint;
    if (mappingOpts.mode === 'crop' && mappingOpts.crop) {
      const { cropX, cropY, cropWidth, cropHeight, vWidth, vHeight } = mappingOpts.crop;
      getPoint = (idx) => {
        const pt = landmarks[idx];
        let x = (((pt.x * vWidth) - cropX) / cropWidth) * width;
        const y = (((pt.y * vHeight) - cropY) / cropHeight) * height;
        if (isMirrored) x = width - x;
        return { x, y };
      };
    } else if (mappingOpts.mode === 'cover') {
      const vWidth = mappingOpts.vWidth || 640;
      const vHeight = mappingOpts.vHeight || 480;
      const scale = Math.max(width / vWidth, height / vHeight);
      const renderW = vWidth * scale;
      const renderH = vHeight * scale;
      const offX = (width - renderW) / 2;
      const offY = (height - renderH) / 2;

      getPoint = (idx) => {
        const pt = landmarks[idx];
        let x = offX + pt.x * renderW;
        const y = offY + pt.y * renderH;
        if (isMirrored) x = width - x;
        return { x, y };
      };
    } else {
      getPoint = (idx) => {
        const pt = landmarks[idx];
        let x = pt.x * width;
        if (isMirrored) x = width - x;
        return { x, y: pt.y * height };
      };
    }

    ctx.save();

    // 1. Phủ Kem nền mịn da & Tone-up (Foundation) giới hạn bên trong đường viền khuôn mặt
    if (this.foundation.enabled && this.foundation.opacity > 0) {
      this.renderFoundation(ctx, getPoint, this.foundation.opacity);
    }

    // 2. Đánh Phấn má hồng (Blush)
    if (this.blush.enabled && this.blush.opacity > 0) {
      this.renderBlush(ctx, getPoint, width, height);
    }

    // 3. Tô Son môi ảo (Lipstick)
    if (this.lipstick.enabled && this.lipstick.opacity > 0) {
      this.renderLipstick(ctx, getPoint);
    }

    // 4. Kẻ viền mắt (Eyeliner)
    if (this.eyeliner.enabled && this.eyeliner.opacity > 0) {
      this.renderEyeliner(ctx, getPoint, isMirrored);
    }

    ctx.restore();
  }

  /**
   * 1. Tô son môi ảo bám chuẩn đường viền 3D
   */
  renderLipstick(ctx, getPoint) {
    ctx.save();

    // Vẽ toàn bộ khuôn môi bằng evenodd rule để khoét rỗng lỗ miệng
    ctx.beginPath();

    // Viền môi ngoài
    const outerPts = [...this.upperLipOuter, ...this.lowerLipOuter];
    const p0 = getPoint(outerPts[0]);
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < outerPts.length; i++) {
      const p = getPoint(outerPts[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();

    // Viền môi trong (ngược chiều để khoét lỗ)
    const innerPts = [...this.upperLipInner, ...this.lowerLipInner];
    const pIn0 = getPoint(innerPts[0]);
    ctx.moveTo(pIn0.x, pIn0.y);
    for (let i = 1; i < innerPts.length; i++) {
      const p = getPoint(innerPts[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();

    // Tô màu son
    ctx.fillStyle = this.lipstick.color;
    ctx.globalAlpha = Math.min(0.85, this.lipstick.opacity * 0.80);
    ctx.globalCompositeOperation = 'multiply';
    ctx.fill('evenodd');

    // Lớp màu phủ tươi tắn
    ctx.globalAlpha = Math.min(0.45, this.lipstick.opacity * 0.40);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fill('evenodd');

    // Hiệu ứng Son bóng (Glossy Specular Sheen)
    if (this.lipstick.finish === 'glossy') {
      const p17 = getPoint(17); // Đáy môi dưới
      const p14 = getPoint(14); // Đáy trong môi dưới
      const sheenX = p17.x;
      const sheenY = (p17.y + p14.y) / 2;
      const sheenW = Math.abs(getPoint(314).x - getPoint(84).x) * 0.65;

      const grad = ctx.createRadialGradient(sheenX, sheenY, 1, sheenX, sheenY, Math.max(3, sheenW));
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.65)');
      grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0)');

      ctx.fillStyle = grad;
      ctx.globalAlpha = 0.60 * this.lipstick.opacity;
      ctx.globalCompositeOperation = 'screen';
      ctx.beginPath();
      ctx.ellipse(sheenX, sheenY, Math.max(3, sheenW), 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * 2. Đánh má hồng đào tự nhiên bám gò má hai bên
   */
  renderBlush(ctx, getPoint, width, height) {
    const pLeft = getPoint(this.leftCheekCenter);
    const pRight = getPoint(this.rightCheekCenter);
    const faceW = Math.hypot(pRight.x - pLeft.x, pRight.y - pLeft.y);
    const radius = Math.max(15, faceW * 0.22);

    ctx.save();
    ctx.globalAlpha = Math.min(0.60, this.blush.opacity * 0.55);
    ctx.globalCompositeOperation = 'screen';

    // Má trái
    const gradL = ctx.createRadialGradient(pLeft.x, pLeft.y, 2, pLeft.x, pLeft.y, radius);
    gradL.addColorStop(0, this.blush.color);
    gradL.addColorStop(0.6, this.blush.color);
    gradL.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradL;
    ctx.beginPath();
    ctx.arc(pLeft.x, pLeft.y, radius, 0, Math.PI * 2);
    ctx.fill();

    // Má phải
    const gradR = ctx.createRadialGradient(pRight.x, pRight.y, 2, pRight.x, pRight.y, radius);
    gradR.addColorStop(0, this.blush.color);
    gradR.addColorStop(0.6, this.blush.color);
    gradR.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradR;
    ctx.beginPath();
    ctx.arc(pRight.x, pRight.y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  /**
   * 3. Kem nền mịn da & Tone-up (Foundation) giới hạn theo đường viền khuôn mặt
   */
  renderFoundation(ctx, getPoint, opacity) {
    if (!this.faceOval || this.faceOval.length === 0) return;

    const nose = getPoint(1);
    const top = getPoint(10);
    const chin = getPoint(152);
    const left = getPoint(234);
    const right = getPoint(454);

    const cx = (left.x + right.x) / 2;
    const cy = (top.y + chin.y) / 2;
    const radius = Math.max(40, Math.hypot(right.x - left.x, chin.y - top.y) * 0.55);

    ctx.save();
    ctx.beginPath();
    const p0 = getPoint(this.faceOval[0]);
    ctx.moveTo(p0.x, p0.y);
    for (let i = 1; i < this.faceOval.length; i++) {
      const p = getPoint(this.faceOval[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.clip();

    // Tán đều phấn nền mịn dịu từ tâm mũi ra viền mặt (không phủ hồng nền phòng)
    const grad = ctx.createRadialGradient(nose.x, nose.y, radius * 0.15, cx, cy, radius);
    grad.addColorStop(0, `rgba(255, 240, 244, ${Math.min(0.28, opacity * 0.25)})`);
    grad.addColorStop(0.75, `rgba(255, 235, 239, ${Math.min(0.18, opacity * 0.16)})`);
    grad.addColorStop(1, 'rgba(255, 235, 239, 0)');

    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = grad;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.restore();
  }

  /**
   * 4. Kẻ viền mí mắt trên (Eyeliner)
   */
  renderEyeliner(ctx, getPoint, isMirrored) {
    ctx.save();
    ctx.strokeStyle = this.eyeliner.color;
    ctx.lineWidth = 2.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = Math.min(0.85, this.eyeliner.opacity);

    // Mắt trái
    ctx.beginPath();
    const pL0 = getPoint(this.leftUpperLash[0]);
    ctx.moveTo(pL0.x, pL0.y);
    for (let i = 1; i < this.leftUpperLash.length; i++) {
      const p = getPoint(this.leftUpperLash[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // Mắt phải
    ctx.beginPath();
    const pR0 = getPoint(this.rightUpperLash[0]);
    ctx.moveTo(pR0.x, pR0.y);
    for (let i = 1; i < this.rightUpperLash.length; i++) {
      const p = getPoint(this.rightUpperLash[i]);
      ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    ctx.restore();
  }
}

// Khởi tạo đối tượng toàn cục OpenMakeup
window.openMakeupManager = new OpenMakeupManager();
