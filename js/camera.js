/**
 * Camera, Video Streaming, Countdown Sequence & Image Ingestion Manager
 * Handles WebRTC live stream, mirror flips, multi-shot sequences, fallbacks,
 * and sample photo generators.
 */

class CameraManager {
  constructor() {
    this.videoElement = null;
    this.stream = null;
    this.isMirrored = true;
    this.currentMode = '4-cut'; // '1-cut', '3-cut', '4-cut', '2x2'
    this.timerSeconds = 3;       // 0 (off), 3, 5
    this.capturedPhotos = [];    // Array of { id, dataUrl, slotIndex, filterId, adjustments }
    this.activeSlotIndex = 0;
    this.isCapturingSequence = false;
    this.cameraAvailable = false;
    this.availableDevices = [];
    this.selectedDeviceId = null;
    this.facingMode = 'user'; // 'user' (trước) hoặc 'environment' (sau)

    // Slot requirements per mode
    this.modeSlotCounts = {
      '1-cut': 1,
      '3-cut': 3,
      '4-cut': 4,
      '2x2': 4
    };
  }

  init(videoElementId) {
    this.videoElement = document.getElementById(videoElementId);
    this.resetPhotos();
    return this.startCamera();
  }

  getRequiredSlots() {
    return this.modeSlotCounts[this.currentMode] || 4;
  }

  resetPhotos() {
    const count = this.getRequiredSlots();
    this.capturedPhotos = new Array(count).fill(null);
    this.activeSlotIndex = 0;
  }

  setMode(mode) {
    if (this.modeSlotCounts[mode]) {
      this.currentMode = mode;
      const count = this.modeSlotCounts[mode];
      // Resize captured photos array preserving existing where possible
      const newPhotos = new Array(count).fill(null);
      for (let i = 0; i < count; i++) {
        if (this.capturedPhotos[i]) {
          newPhotos[i] = this.capturedPhotos[i];
        }
      }
      this.capturedPhotos = newPhotos;
      this.activeSlotIndex = Math.min(this.activeSlotIndex, count - 1);
    }
  }

  async startCamera(deviceId = null) {
    // Stop any existing stream
    this.stopCamera();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      this.handleCameraError(new Error('MediaDevices API not supported on this browser or context.'));
      return false;
    }

    try {
      const constraints = {
        audio: false,
        video: {
          width: { ideal: 1920, min: 640 },
          height: { ideal: 1080, min: 480 },
          facingMode: deviceId ? undefined : { ideal: this.facingMode },
          deviceId: deviceId ? { exact: deviceId } : undefined
        }
      };

      try {
        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
      } catch (firstErr) {
        console.warn('Initial camera constraints failed, attempting fallback to generic video: true...', firstErr);
        // Fallback constraint (Issue 5)
        this.stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
      }

      if (this.videoElement) {
        this.videoElement.srcObject = this.stream;
        await this.videoElement.play();
      }
      this.cameraAvailable = true;
      this.selectedDeviceId = deviceId;
      this.updateMirrorClass();
      await this.enumerateDevices();
      this.hideCameraError();
      return true;
    } catch (err) {
      console.warn('Camera access could not be established:', err);
      this.handleCameraError(err);
      return false;
    }
  }

  stopCamera() {
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    if (this.videoElement) {
      this.videoElement.srcObject = null;
    }
  }

  async enumerateDevices() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      this.availableDevices = devices.filter((d) => d.kind === 'videoinput');

      const select = document.getElementById('camera-select');
      if (select) {
        select.innerHTML = '';
        if (this.availableDevices.length === 0) {
          select.innerHTML = '<option value="">No camera detected</option>';
        } else {
          this.availableDevices.forEach((device, idx) => {
            const opt = document.createElement('option');
            opt.value = device.deviceId;
            opt.textContent = device.label || `Camera ${idx + 1}`;
            if (device.deviceId === this.selectedDeviceId) {
              opt.selected = true;
            }
            select.appendChild(opt);
          });
        }
      }
    } catch (e) {
      console.warn('enumerateDevices error:', e);
    }
  }

  toggleMirror(force) {
    this.isMirrored = force !== undefined ? force : !this.isMirrored;
    this.updateMirrorClass();
    return this.isMirrored;
  }

  /**
   * Đổi camera trước / sau (user / environment) - Rất tiện lợi cho thiết bị di động
   */
  async flipFacingMode() {
    this.facingMode = this.facingMode === 'user' ? 'environment' : 'user';
    // Khi dùng camera sau thì tắt lật gương, camera trước thì bật lật gương
    this.isMirrored = this.facingMode === 'user';
    this.updateMirrorClass();
    await this.startCamera();
    return this.facingMode;
  }

  updateMirrorClass() {
    if (this.videoElement) {
      if (this.isMirrored) {
        this.videoElement.classList.add('mirrored');
      } else {
        this.videoElement.classList.remove('mirrored');
      }
    }
  }

  handleCameraError(err) {
    this.cameraAvailable = false;
    const fallbackBanner = document.getElementById('camera-fallback-banner');
    const cameraView = document.getElementById('booth-viewfinder');
    if (fallbackBanner) fallbackBanner.classList.remove('hidden');
    if (cameraView) cameraView.classList.add('camera-disabled');

    const errText = document.getElementById('camera-error-text');
    if (errText) {
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errText.textContent = 'Bạn chưa cấp quyền truy cập máy ảnh. Bạn có thể tải ảnh từ máy lên hoặc nhấn "Dùng ảnh mẫu có sẵn" để trải nghiệm ngay!';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errText.textContent = 'Không tìm thấy webcam trên thiết bị. Bạn có thể tải ảnh từ máy hoặc nhấn "Dùng ảnh mẫu có sẵn" nhé!';
      } else {
        errText.textContent = 'Không thể kết nối máy ảnh. Bạn hãy tải ảnh từ máy hoặc nhấn "Dùng ảnh mẫu có sẵn" để bắt đầu!';
      }
    }
  }

  hideCameraError() {
    const fallbackBanner = document.getElementById('camera-fallback-banner');
    const cameraView = document.getElementById('booth-viewfinder');
    if (fallbackBanner) fallbackBanner.classList.add('hidden');
    if (cameraView) cameraView.classList.remove('camera-disabled');
  }

  /**
   * Snaps a single frame from the live video, cropped to 3:4 portrait ratio
   */
  captureFrameFromVideo(targetW = 900, targetH = 1200, mimeType = 'image/jpeg', quality = 0.95) {
    if (!this.videoElement || !this.videoElement.videoWidth) return null;

    const vWidth = this.videoElement.videoWidth;
    const vHeight = this.videoElement.videoHeight;

    // Target 3:4 portrait crop for photobooth
    const targetAspect = targetW / targetH;
    let cropWidth, cropHeight, cropX, cropY;

    if (vWidth / vHeight > targetAspect) {
      cropHeight = vHeight;
      cropWidth = vHeight * targetAspect;
      cropX = (vWidth - cropWidth) / 2;
      cropY = 0;
    } else {
      cropWidth = vWidth;
      cropHeight = vWidth / targetAspect;
      cropX = 0;
      cropY = (vHeight - cropHeight) / 2;
    }

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');

    ctx.save();
    if (this.isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(
      this.videoElement,
      cropX, cropY, cropWidth, cropHeight,
      0, 0, canvas.width, canvas.height
    );
    ctx.restore();

    // Bake active AR Face Filter & OpenMakeup onto the captured photo frame with exact crop mapping
    const hasMakeup = window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect();
    if (window.arFilterManager && (window.arFilterManager.activeFilter !== 'none' || hasMakeup)) {
      window.arFilterManager.bakeToCapturedCanvas(canvas, this.isMirrored, {
        cropX,
        cropY,
        cropWidth,
        cropHeight,
        vWidth,
        vHeight
      });
    }

    return { canvas, dataUrl: canvas.toDataURL(mimeType, quality) };
  }

  /**
   * Trigger the screen flash visual effect
   */
  triggerFlash() {
    const flashEl = document.getElementById('flash-overlay');
    if (flashEl) {
      flashEl.classList.remove('flash-animate');
      void flashEl.offsetWidth; // force reflow
      flashEl.classList.add('flash-animate');
    }
    if (window.soundEffects) {
      window.soundEffects.playShutter();
    }
  }

  /**
   * Run countdown overlay and return a promise when complete
   */
  async runCountdown(seconds) {
    const countdownEl = document.getElementById('countdown-overlay');
    const numberEl = document.getElementById('countdown-number');
    if (!countdownEl || !numberEl) return;

    if (seconds <= 0) {
      return;
    }

    countdownEl.classList.remove('hidden');

    for (let i = seconds; i > 0; i--) {
      numberEl.textContent = i;
      numberEl.classList.remove('pulse-number');
      void numberEl.offsetWidth;
      numberEl.classList.add('pulse-number');

      if (window.soundEffects) {
        window.soundEffects.playBeep(false);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    // Hiệu ứng "CƯỜI LÊN NÀO! 📸"
    numberEl.textContent = '📸 CƯỜI LÊN NÀO!';
    if (window.soundEffects) {
      window.soundEffects.playBeep(true);
    }
    await new Promise((resolve) => setTimeout(resolve, 400));
    countdownEl.classList.add('hidden');
  }

  /**
   * Capture a single photo into the specified slot (or next empty slot)
   */
  async captureSingle(targetSlot = null) {
    // Issue 5: If webcam unavailable, alert immediately without running countdown
    if (!this.cameraAvailable || !this.videoElement || !this.videoElement.videoWidth) {
      document.dispatchEvent(new CustomEvent('cameranotavailable'));
      return false;
    }

    const slot = targetSlot !== null ? targetSlot : this.getNextEmptySlot();
    if (slot >= this.getRequiredSlots()) return false;

    if (this.timerSeconds > 0) {
      await this.runCountdown(this.timerSeconds);
    }

    this.triggerFlash();
    const shot = this.captureFrameFromVideo();
    if (!shot) return false;

    this.setSlotPhoto(slot, shot.dataUrl);
    return true;
  }

  /**
   * Quay và tạo ảnh động GIF trực tiếp từ luồng webcam (2.5 giây, ~14 khung hình)
   */
  async captureLiveGif(onFrameProgress) {
    if (!this.cameraAvailable || !this.videoElement || !this.videoElement.videoWidth) {
      document.dispatchEvent(new CustomEvent('cameranotavailable'));
      return null;
    }

    if (this.timerSeconds > 0) {
      await this.runCountdown(this.timerSeconds);
    }

    const recordingBanner = document.getElementById('live-gif-recording-banner');
    const timerLabel = document.getElementById('gif-rec-timer');
    if (recordingBanner) recordingBanner.classList.remove('hidden');

    const durationMs = 2500;
    const intervalMs = 180;
    const bakedFrames = [];
    let posterFrame = null;
    const startTime = performance.now();
    const hasFilter = window.filterManager && window.filterManager.currentPreset !== 'normal';

    // Tạo sẵn 1 canvas tạm nếu cần nướng bộ lọc màu để không tạo/decode 14 ảnh lớn
    const filterCanvas = hasFilter ? document.createElement('canvas') : null;
    if (filterCanvas) {
      filterCanvas.width = 360;
      filterCanvas.height = 480;
    }

    while (performance.now() - startTime < durationMs) {
      const elapsed = performance.now() - startTime;
      const remaining = Math.max(0, ((durationMs - elapsed) / 1000)).toFixed(1);
      if (timerLabel) timerLabel.textContent = `${remaining}s`;

      // Chụp trực tiếp ở kích thước GIF 360x480 giúp nhanh hơn ~6x và tiết kiệm RAM
      const shot = this.captureFrameFromVideo(360, 480, 'image/jpeg', 0.90);
      if (shot) {
        if (!posterFrame) {
          const hiResPoster = this.captureFrameFromVideo(900, 1200, 'image/jpeg', 0.95);
          posterFrame = hiResPoster ? hiResPoster.dataUrl : shot.dataUrl;
        }
        if (hasFilter && filterCanvas) {
          const fCtx = filterCanvas.getContext('2d');
          fCtx.clearRect(0, 0, 360, 480);
          window.filterManager.bakeToCanvas(fCtx, shot.canvas, 360, 480);
          bakedFrames.push(filterCanvas.toDataURL('image/jpeg', 0.9));
        } else {
          bakedFrames.push(shot.dataUrl);
        }
      }
      if (onFrameProgress) {
        onFrameProgress(bakedFrames.length);
      }
      await new Promise((r) => setTimeout(r, intervalMs));
    }

    if (recordingBanner) recordingBanner.classList.add('hidden');

    if (bakedFrames.length === 0) {
      throw new Error('Không thể ghi lại khung hình từ máy ảnh.');
    }

    return new Promise((resolve, reject) => {
      if (typeof window.gifshot === 'undefined') {
        return reject(new Error('Thư viện tạo GIF (gifshot) chưa được tải sẵn.'));
      }

      window.gifshot.createGIF(
        {
          images: bakedFrames,
          gifWidth: 360,
          gifHeight: 480,
          interval: 0.18,
          numWorkers: 2
        },
        (obj) => {
          if (!obj.error) {
            resolve({
              gifDataUrl: obj.image,
              posterFrame: posterFrame || bakedFrames[0]
            });
          } else {
            reject(new Error(obj.errorMsg || 'Không thể tạo ảnh GIF.'));
          }
        }
      );
    });
  }

  /**
   * Run automated sequence: captures all empty slots one by one with countdown
   */
  async captureFullSequence(onProgress) {
    // Issue 5: If webcam unavailable, alert immediately without running countdown
    if (!this.cameraAvailable || !this.videoElement || !this.videoElement.videoWidth) {
      document.dispatchEvent(new CustomEvent('cameranotavailable'));
      return false;
    }

    if (this.isCapturingSequence) return;
    this.isCapturingSequence = true;

    try {
      const totalSlots = this.getRequiredSlots();
      for (let slot = 0; slot < totalSlots; slot++) {
        if (onProgress) onProgress(slot, totalSlots);
        this.activeSlotIndex = slot;

        if (this.timerSeconds > 0) {
          await this.runCountdown(this.timerSeconds);
        }

        this.triggerFlash();
        const shot = this.captureFrameFromVideo();
        if (shot) {
          this.setSlotPhoto(slot, shot.dataUrl);
        }

        // Short breathing pause between shots
        if (slot < totalSlots - 1) {
          await new Promise((resolve) => setTimeout(resolve, 1000));
        }
      }

      if (onProgress) onProgress(totalSlots, totalSlots);
    } finally {
      this.isCapturingSequence = false;
    }
  }

  getNextEmptySlot() {
    const idx = this.capturedPhotos.findIndex((p) => p === null);
    return idx === -1 ? 0 : idx;
  }

  areAllSlotsFilled() {
    return this.capturedPhotos.length === this.getRequiredSlots() && this.capturedPhotos.every((p) => p !== null);
  }

  setSlotPhoto(slotIndex, dataUrl) {
    if (slotIndex >= 0 && slotIndex < this.getRequiredSlots()) {
      this.capturedPhotos[slotIndex] = {
        id: 'photo_' + Date.now() + '_' + slotIndex,
        dataUrl,
        slotIndex
      };

      const event = new CustomEvent('photoscaptured', { detail: { slotIndex, count: this.capturedPhotos.filter(Boolean).length } });
      document.dispatchEvent(event);
    }
  }

  clearSlot(slotIndex) {
    if (slotIndex >= 0 && slotIndex < this.capturedPhotos.length) {
      this.capturedPhotos[slotIndex] = null;
      const event = new CustomEvent('photoscaptured', { detail: { slotIndex, count: this.capturedPhotos.filter(Boolean).length } });
      document.dispatchEvent(event);
    }
  }

  /**
   * Loads user-uploaded images into empty slots sequentially, downscaled cleanly to save memory
   */
  async loadUploadedFiles(fileList) {
    const files = Array.from(fileList).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return 0;

    const maxSlots = this.getRequiredSlots();
    const limit = Math.min(files.length, maxSlots);
    let loaded = 0;

    for (let i = 0; i < limit; i++) {
      const dataUrl = await this.readAndScaleImageFile(files[i]);
      if (!dataUrl) continue;
      // Tìm ô trống tiếp theo; chỉ ghi đè ô theo thứ tự nếu đã đầy từ trước
      const emptyIdx = this.capturedPhotos.findIndex((p) => p === null);
      const targetSlot = emptyIdx !== -1 ? emptyIdx : (i % maxSlots);
      this.setSlotPhoto(targetSlot, dataUrl);
      loaded++;
    }
    return loaded;
  }

  readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  async readAndScaleImageFile(file, maxW = 1200, maxH = 1600) {
    const rawUrl = await this.readFileAsDataUrl(file);
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        if (img.width <= maxW && img.height <= maxH) {
          return resolve(rawUrl);
        }
        const scale = Math.min(maxW / img.width, maxH / img.height);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * scale);
        c.height = Math.round(img.height * scale);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', 0.92));
      };
      img.onerror = () => resolve(rawUrl);
      img.src = rawUrl;
    });
  }

  /**
   * Procedural sample photobooth photos generator.
   * Creates 4 high-quality, aesthetic character portrait illustrations on canvas
   * so the photobooth can be thoroughly tested immediately even without camera access!
   */
  generateSamplePhotos() {
    const poses = [
      {
        bg: '#FFE4E6', // pastel pink
        name: 'Heart Hands & Smile',
        draw: (ctx, w, h) => {
          // Head / hair
          ctx.fillStyle = '#262626';
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.42, w * 0.28, Math.PI, 0);
          ctx.fill();

          // Face
          ctx.fillStyle = '#FEE2E2';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.48, w * 0.22, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Front bangs
          ctx.fillStyle = '#262626';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.34, w * 0.22, h * 0.08, 0, 0, Math.PI);
          ctx.fill();

          // Eyes (happy closed arcs)
          ctx.strokeStyle = '#1F2937';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(w * 0.42, h * 0.46, 14, Math.PI * 0.8, Math.PI * 0.2, true);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(w * 0.58, h * 0.46, 14, Math.PI * 0.8, Math.PI * 0.2, true);
          ctx.stroke();

          // Rosy cheeks
          ctx.fillStyle = '#FDA4AF';
          ctx.beginPath();
          ctx.arc(w * 0.38, h * 0.52, 16, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(w * 0.62, h * 0.52, 16, 0, Math.PI * 2);
          ctx.fill();

          // Big cute smile
          ctx.strokeStyle = '#E11D48';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.54, 20, 0.1 * Math.PI, 0.9 * Math.PI);
          ctx.stroke();

          // Pastel shirt
          ctx.fillStyle = '#FF90B3';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.85, w * 0.38, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Heart hands near chin
          ctx.font = '64px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🫶', w / 2, h * 0.72);
        }
      },
      {
        bg: '#E0F2FE', // baby blue
        name: 'Wink & Peace Sign',
        draw: (ctx, w, h) => {
          // Hair
          ctx.fillStyle = '#451A03';
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.42, w * 0.29, Math.PI, 0);
          ctx.fill();

          // Face
          ctx.fillStyle = '#FFEDD5';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.48, w * 0.22, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Bangs
          ctx.fillStyle = '#451A03';
          ctx.beginPath();
          ctx.arc(w * 0.44, h * 0.36, w * 0.16, 0, Math.PI);
          ctx.arc(w * 0.58, h * 0.36, w * 0.14, 0, Math.PI);
          ctx.fill();

          // Left eye winking (arc)
          ctx.strokeStyle = '#1E293B';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(w * 0.41, h * 0.46, 14, 0.2 * Math.PI, 0.8 * Math.PI);
          ctx.stroke();

          // Right eye open big
          ctx.fillStyle = '#1E293B';
          ctx.beginPath();
          ctx.ellipse(w * 0.59, h * 0.46, 10, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          // catchlight
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(w * 0.57, h * 0.44, 4, 0, Math.PI * 2);
          ctx.fill();

          // Cheeks
          ctx.fillStyle = '#F472B6';
          ctx.beginPath();
          ctx.arc(w * 0.37, h * 0.52, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(w * 0.63, h * 0.52, 14, 0, Math.PI * 2);
          ctx.fill();

          // Tongue out smile
          ctx.strokeStyle = '#E11D48';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.54, 18, 0, Math.PI);
          ctx.stroke();

          // Blue sweater
          ctx.fillStyle = '#38BDF8';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.85, w * 0.38, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Peace sign emoji
          ctx.font = '68px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('✌️', w * 0.76, h * 0.68);
        }
      },
      {
        bg: '#EDE9FE', // pastel lavender
        name: 'Cool Y2K Sunglasses',
        draw: (ctx, w, h) => {
          // Bob hair
          ctx.fillStyle = '#1E1B4B';
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.42, w * 0.3, Math.PI, 0);
          ctx.rect(w * 0.2, h * 0.42, w * 0.6, h * 0.22);
          ctx.fill();

          // Face
          ctx.fillStyle = '#FEE2E2';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.49, w * 0.21, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Y2K Star Hair Clip
          ctx.fillStyle = '#FBBF24';
          ctx.font = '36px sans-serif';
          ctx.fillText('⭐', w * 0.24, h * 0.35);

          // Cool dark sunglasses
          ctx.fillStyle = '#0F172A';
          ctx.strokeStyle = '#EC4899';
          ctx.lineWidth = 4;
          // Left lens
          ctx.beginPath();
          ctx.roundRect(w * 0.32, h * 0.44, w * 0.16, h * 0.08, 10);
          ctx.fill();
          ctx.stroke();
          // Right lens
          ctx.beginPath();
          ctx.roundRect(w * 0.52, h * 0.44, w * 0.16, h * 0.08, 10);
          ctx.fill();
          ctx.stroke();
          // Bridge
          ctx.beginPath();
          ctx.moveTo(w * 0.48, h * 0.47);
          ctx.lineTo(w * 0.52, h * 0.47);
          ctx.stroke();

          // Smirk
          ctx.strokeStyle = '#BE185D';
          ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.arc(w * 0.53, h * 0.58, 14, 0.1 * Math.PI, 0.7 * Math.PI);
          ctx.stroke();

          // Lilac jacket
          ctx.fillStyle = '#818CF8';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.86, w * 0.38, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Sparkle emoji
          ctx.font = '54px sans-serif';
          ctx.fillText('✨', w * 0.78, h * 0.48);
        }
      },
      {
        bg: '#FEF08A', // soft pastel butter
        name: 'Cat Paws & Rosy Cheeks',
        draw: (ctx, w, h) => {
          // Hair
          ctx.fillStyle = '#78350F';
          ctx.beginPath();
          ctx.arc(w / 2, h * 0.42, w * 0.28, Math.PI, 0);
          ctx.fill();

          // Cute cat ear headband
          ctx.fillStyle = '#FB7185';
          ctx.strokeStyle = '#BE123C';
          ctx.lineWidth = 4;
          // left ear
          ctx.beginPath();
          ctx.moveTo(w * 0.3, h * 0.28);
          ctx.lineTo(w * 0.22, h * 0.14);
          ctx.lineTo(w * 0.4, h * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // right ear
          ctx.beginPath();
          ctx.moveTo(w * 0.7, h * 0.28);
          ctx.lineTo(w * 0.78, h * 0.14);
          ctx.lineTo(w * 0.6, h * 0.22);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Face
          ctx.fillStyle = '#FFF1F2';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.48, w * 0.22, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Big shiny round eyes
          ctx.fillStyle = '#1C1917';
          ctx.beginPath();
          ctx.arc(w * 0.4, h * 0.47, 13, 0, Math.PI * 2);
          ctx.arc(w * 0.6, h * 0.47, 13, 0, Math.PI * 2);
          ctx.fill();

          // Catchlights
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(w * 0.38, h * 0.45, 5, 0, Math.PI * 2);
          ctx.arc(w * 0.42, h * 0.49, 2.5, 0, Math.PI * 2);
          ctx.arc(w * 0.58, h * 0.45, 5, 0, Math.PI * 2);
          ctx.arc(w * 0.62, h * 0.49, 2.5, 0, Math.PI * 2);
          ctx.fill();

          // Kitty nose & mouth :3
          ctx.fillStyle = '#F43F5E';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.53, 5, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#1C1917';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.arc(w * 0.47, h * 0.56, 9, 0, Math.PI);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(w * 0.53, h * 0.56, 9, 0, Math.PI);
          ctx.stroke();

          // Whiskers
          ctx.strokeStyle = '#FB7185';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(w * 0.28, h * 0.53); ctx.lineTo(w * 0.2, h * 0.52);
          ctx.moveTo(w * 0.28, h * 0.56); ctx.lineTo(w * 0.21, h * 0.58);
          ctx.moveTo(w * 0.72, h * 0.53); ctx.lineTo(w * 0.8, h * 0.52);
          ctx.moveTo(w * 0.72, h * 0.56); ctx.lineTo(w * 0.79, h * 0.58);
          ctx.stroke();

          // Green striped hoodie
          ctx.fillStyle = '#86EFAC';
          ctx.beginPath();
          ctx.ellipse(w / 2, h * 0.86, w * 0.38, h * 0.22, 0, 0, Math.PI * 2);
          ctx.fill();

          // Cat paws
          ctx.font = '64px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🐾', w * 0.32, h * 0.72);
          ctx.fillText('🐾', w * 0.68, h * 0.72);
        }
      }
    ];

    const required = this.getRequiredSlots();
    for (let i = 0; i < required; i++) {
      const pose = poses[i % poses.length];
      const canvas = document.createElement('canvas');
      canvas.width = 900;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');

      // Draw background
      ctx.fillStyle = pose.bg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Add gentle decorative backdrop circles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.beginPath();
      ctx.arc(canvas.width * 0.2, canvas.height * 0.15, 120, 0, Math.PI * 2);
      ctx.arc(canvas.width * 0.85, canvas.height * 0.85, 160, 0, Math.PI * 2);
      ctx.fill();

      // Render pose
      pose.draw(ctx, canvas.width, canvas.height);

      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      this.setSlotPhoto(i, dataUrl);
    }
  }
}

// Global instance
window.cameraManager = new CameraManager();
