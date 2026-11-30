/**
 * Bộ lọc khuôn mặt thực tế ảo AR & Three.js 3D Engine (WebAR 6-DoF Face Tracking)
 * Tích hợp song song:
 *  1. Mô hình AR 3D không gian thực thụ (Three.js WebGL / GLTF/GLB):
 *     - Bám khuôn mặt 6 bậc tự do (Pitch, Yaw, Roll, X, Y, Z).
 *     - Đổ bóng thực tế, ánh sáng môi trường AmbientLight & DirectionalLight.
 *  2. Bộ lọc 2D Multi-Part AR chuẩn Ponytail (tệp PNG trong suốt có sẵn).
 *  3. Kết hợp liền mạch cùng Bộ trang điểm ảo OpenMakeup SDK.
 */

class ARFilterManager {
  constructor() {
    this.activeFilter = 'none';
    this.faceMesh = null;
    this.isModelLoaded = false;
    this.isLoadingModel = false;
    this.videoElement = null;
    this.canvasElement = null;
    this.ctx = null;
    this.lastProcessedTime = 0;
    this.processIntervalMs = 33; // ~30 FPS
    this.animationFrameId = null;
    this.isDetecting = false;

    this.rawVideoWidth = 0;
    this.rawVideoHeight = 0;

    // Làm mịn điểm mốc theo thời gian (exponential smoothing)
    this.smoothedLandmarks = null;
    this.smoothingFactor = 0.65;
    this.faceDetected = false;
    this.lastFaceDetectedTime = 0;

    // Đường dẫn phụ kiện 2D PNG (nạp lười theo nhu cầu thay vì tải toàn bộ 3.3MB lúc khởi động)
    this.assetPaths = {
      'sunglasses-pixel': 'assets/ar/sunglasses-pixel.png',
      'cat-ears': 'assets/ar/cat-ears.png',
      'dog-left-ear': 'assets/ar/dog-left-ear.png',
      'dog-right-ear': 'assets/ar/dog-right-ear.png',
      'dog-nose': 'assets/ar/dog-nose.png',
      'dog-tongue': 'assets/ar/dog-tongue.png',
      'flower-crown': 'assets/ar/flower-crown.png',
      'devil-horns': 'assets/ar/devil-horns.png',
      'angel-halo': 'assets/ar/angel-halo.png',
      'coquette-bow': 'assets/ar/coquette-bow.png',
      'cowboy-hat': 'assets/ar/cowboy-hat.png',
      'heart-glasses': 'assets/ar/heart-glasses.png',
      'cyber-visor': 'assets/ar/cyber-visor.png',
      'clown-nose': 'assets/ar/clown-nose.png',
      'party-hat': 'assets/ar/party-hat.png',
      'mustache': 'assets/ar/mustache.png',
      'banuba-butterflies': 'assets/ar/banuba-butterflies.png',
      'banana-hat': 'assets/ar/banana-hat.png'
    };
    this.assets = {};

    // Cấu hình chuẩn hóa phụ kiện 3D GLTF (chỉ tải từng tệp khi người dùng chọn)
    this.accessoryConfigs = {
      'sunglasses-3d': {
        url: 'assets/models/sunglasses-3d.glb',
        targetWidth: 1.05,
        anchorType: 'midEyes',
        positionOffset: { x: 0, y: -0.12, z: 0.08 },
        rotationOffset: { x: 0, y: 0, z: 0 }
      },
      'golden-crown-3d': {
        url: 'assets/models/golden-crown-3d.glb',
        targetWidth: 1.45,
        anchorType: 'topHead',
        positionOffset: { x: 0, y: 0.18, z: -0.04 },
        rotationOffset: { x: 0, y: 0, z: 0 }
      },
      'venice_mask-3d': {
        url: 'assets/models/venice_mask.glb',
        targetWidth: 1.60,
        anchorType: 'midEyes',
        positionOffset: { x: 0.02, y: 0.06, z: 0.05 },
        rotationOffset: { x: 0, y: 0, z: 0 }
      },
      'duck-yellow-3d': {
        url: 'assets/models/duck-yellow-3d.glb',
        targetWidth: 0.55,
        anchorType: 'topHead',
        positionOffset: { x: 0, y: 0.22, z: 0 },
        rotationOffset: { x: 0, y: -90, z: 0 }
      }
    };

    // Quản lý Three.js 3D WebAR
    this.threeRenderer = null;
    this.threeScene = null;
    this.threeCamera = null;
    this.threeLoader = null;
    this.threeModels = {};
    this.threeLoadingModels = {};
    this.isThreeReady = false;
    this.isThreeLoading = false;
  }

  getAsset(key) {
    if (this.assets[key]) return this.assets[key];
    const src = this.assetPaths[key];
    if (!src) return null;
    const img = new Image();
    img.src = src;
    this.assets[key] = img;
    return img;
  }

  init(videoEl, canvasEl) {
    this.videoElement = videoEl;
    this.canvasElement = canvasEl;
    if (this.canvasElement) {
      this.ctx = this.canvasElement.getContext('2d', { alpha: true });
    }
    this.syncLoopState();
  }

  /**
   * Tự động bật/tắt vòng lặp RAF và tải lười MediaPipe / Three.js đúng lúc cần dùng
   */
  syncLoopState() {
    const hasMakeup = window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect();
    const isFilterActive = this.activeFilter !== 'none';
    const viewBooth = document.getElementById('view-booth');
    const isBoothVisible = !viewBooth || !viewBooth.classList.contains('hidden');

    if ((isFilterActive || hasMakeup) && isBoothVisible) {
      this.loadMediaPipeFaceMesh();
      if (isFilterActive && this.activeFilter.endsWith('-3d')) {
        this.ensure3DModel(this.activeFilter);
      }
      if (!this.animationFrameId) {
        this.startRenderLoop();
      }
    } else {
      this.stopRenderLoop();
      if (this.ctx && this.canvasElement) {
        this.ctx.clearRect(0, 0, this.canvasElement.width, this.canvasElement.height);
      }
    }
  }

  /**
   * Khởi tạo Three.js 3D Engine (không tải trước mô hình .glb)
   */
  async initThreeEngine() {
    if (this.isThreeReady) return true;
    if (this.threeInitPromise) return this.threeInitPromise;

    this.isThreeLoading = true;
    this.threeInitPromise = (async () => {
      try {
        if (typeof window.THREE === 'undefined') {
          for (let i = 0; i < 40; i++) {
            if (typeof window.THREE !== 'undefined') break;
            await new Promise((r) => setTimeout(r, 100));
          }
        }

        if (typeof window.THREE !== 'undefined') {
          const THREE = window.THREE;
          const w = 640, h = 480;

          this.threeRenderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true,
            preserveDrawingBuffer: true
          });
          this.threeRenderer.setSize(w, h, false);
          this.threeRenderer.setClearColor(0x000000, 0);

          this.threeScene = new THREE.Scene();
          this.threeCamera = new THREE.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, 0.1, 2000);
          this.threeCamera.position.z = 500;

          const ambLight = new THREE.AmbientLight(0xffffff, 1.2);
          this.threeScene.add(ambLight);

          const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
          dirLight.position.set(1.5, 2, 3);
          this.threeScene.add(dirLight);

          const dirLightBack = new THREE.DirectionalLight(0xffeedd, 0.8);
          dirLightBack.position.set(-1.5, -1, -2);
          this.threeScene.add(dirLightBack);

          this.threeLoader = new THREE.GLTFLoader();
          if (typeof THREE.DRACOLoader !== 'undefined') {
            const dracoLoader = new THREE.DRACOLoader();
            dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/');
            this.threeLoader.setDRACOLoader(dracoLoader);
          }

          this.isThreeReady = true;
          this.isThreeLoading = false;
          return true;
        }
      } catch (err) {
        console.warn('Khởi tạo Three.js thất bại:', err);
      }
      this.isThreeLoading = false;
      this.threeInitPromise = null;
      return false;
    })();

    return this.threeInitPromise;
  }

  /**
   * Tải đúng 1 mô hình .glb theo yêu cầu và lưu bộ nhớ đệm (tiết kiệm ~5.6MB tải ban đầu)
   */
  async ensure3DModel(key) {
    const options = this.accessoryConfigs[key];
    if (!options) return null;
    if (this.threeModels[key]) return this.threeModels[key];
    if (this.threeLoadingModels[key]) return this.threeLoadingModels[key];

    const ready = await this.initThreeEngine();
    if (!ready || !this.threeLoader) return null;

    const THREE = window.THREE;
    const faceAnchor = new THREE.Group();
    faceAnchor.visible = false;
    this.threeScene.add(faceAnchor);

    const wrapperGroup = new THREE.Group();
    faceAnchor.add(wrapperGroup);

    this.threeLoadingModels[key] = new Promise((resolve) => {
      this.threeLoader.load(
        options.url,
        (gltf) => {
          const model = gltf.scene;
          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());

          model.position.sub(center);

          const targetWidth = options.targetWidth || 1.0;
          const scaleFactor = targetWidth / (size.x > 0 ? size.x : 1.0);
          wrapperGroup.scale.setScalar(scaleFactor);

          if (options.rotationOffset) {
            wrapperGroup.rotation.set(
              THREE.MathUtils.degToRad(options.rotationOffset.x || 0),
              THREE.MathUtils.degToRad(options.rotationOffset.y || 0),
              THREE.MathUtils.degToRad(options.rotationOffset.z || 0)
            );
          }
          if (options.positionOffset) {
            wrapperGroup.position.set(
              options.positionOffset.x || 0,
              options.positionOffset.y || 0,
              options.positionOffset.z || 0
            );
          }

          wrapperGroup.add(model);
          this.threeModels[key] = faceAnchor;
          delete this.threeLoadingModels[key];
          resolve(faceAnchor);
        },
        undefined,
        (err) => {
          console.warn(`Lỗi nạp mô hình 3D ${key}:`, err);
          this.threeScene.remove(faceAnchor);
          delete this.threeLoadingModels[key];
          resolve(null);
        }
      );
    });

    return this.threeLoadingModels[key];
  }

  async loadMediaPipeFaceMesh() {
    if (this.isModelLoaded || this.isLoadingModel) return;
    this.isLoadingModel = true;

    try {
      if (typeof window.FaceMesh === 'undefined') {
        for (let i = 0; i < 30; i++) {
          if (typeof window.FaceMesh !== 'undefined') break;
          await new Promise((r) => setTimeout(r, 100));
        }
      }

      if (typeof window.FaceMesh !== 'undefined') {
        this.faceMesh = new window.FaceMesh({
          locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/${file}`
        });

        this.faceMesh.setOptions({
          maxNumFaces: 1,
          refineLandmarks: true,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        this.faceMesh.onResults((results) => {
          this.handleFaceResults(results);
        });

        this.isModelLoaded = true;
        this.isLoadingModel = false;
        console.log('MediaPipe FaceMesh đã tải thành công.');
      } else {
        this.isLoadingModel = false;
      }
    } catch (err) {
      console.warn('Khởi tạo MediaPipe FaceMesh thất bại:', err);
      this.isLoadingModel = false;
    }
  }

  setFilter(filterId) {
    this.activeFilter = filterId;
    const badge = document.getElementById('ar-filter-active-badge');
    if (badge) {
      if (filterId === 'none') {
        badge.classList.add('hidden');
      } else {
        badge.classList.remove('hidden');
        badge.textContent = `AR: ${this.getFilterName(filterId)}`;
      }
    }

    const triggerBadge = document.getElementById('ar-trigger-badge');
    if (triggerBadge) {
      if (filterId === 'none') {
        triggerBadge.textContent = 'Tắt';
        triggerBadge.classList.remove('active');
      } else {
        triggerBadge.textContent = this.getFilterName(filterId);
        triggerBadge.classList.add('active');
      }
    }

    this.syncLoopState();
  }

  getFilterName(id) {
    const names = {
      'sunglasses-3d': '🕶️ Kính Râm 3D',
      'golden-crown-3d': '👑 Vương Miện Hoàng Gia 3D',
      'venice_mask-3d': '🎭 Mặt Nạ Venice 3D',
      'duck-yellow-3d': '🐥 Vịt Vàng Đội Đầu 3D',
      'pixel-sunglasses': '🕶️ Kính Pixel 8-bit',
      'dog-filter': '🐶 Chú Cún Tinh Nghịch',
      'cat-ears': '🐱 Tai Mèo Dễ Thương',
      'devil-horns': '😈 Sừng Ác Quỷ',
      'angel-halo': '✨ Hào Quang Thiên Thần',
      'flower-crown': '👑 Vương Miện Hoa',
      'coquette-bow': '🎀 Nơ Hồng Coquette',
      'cowboy-hat': '🤠 Mũ Cao Bồi (2D)',
      'heart-glasses': '💖 Kính Trái Tim Y2K',
      'cyber-visor': '👽 Kính Visor Cyberpunk',
      'party-clown': '🤡 Chú Hề Sinh Nhật',
      'mustache': '🥸 Ria Mép Quý Tộc',
      'banuba-butterflies': '🦋 Bướm Dạ Quang Banuba',
      'banana-hat': '🍌 Mũ Chuối Vàng Meme'
    };
    return names[id] || id;
  }

  handleFaceResults(results) {
    this.isDetecting = false;

    if (results.multiFaceLandmarks && results.multiFaceLandmarks.length > 0) {
      const rawLandmarks = results.multiFaceLandmarks[0];
      this.faceDetected = true;
      this.lastFaceDetectedTime = performance.now();

      if (!this.smoothedLandmarks) {
        this.smoothedLandmarks = rawLandmarks.map((pt) => ({ x: pt.x, y: pt.y, z: pt.z }));
      } else {
        const alpha = this.smoothingFactor;
        for (let i = 0; i < rawLandmarks.length; i++) {
          this.smoothedLandmarks[i].x = this.smoothedLandmarks[i].x * (1 - alpha) + rawLandmarks[i].x * alpha;
          this.smoothedLandmarks[i].y = this.smoothedLandmarks[i].y * (1 - alpha) + rawLandmarks[i].y * alpha;
          this.smoothedLandmarks[i].z = this.smoothedLandmarks[i].z * (1 - alpha) + rawLandmarks[i].z * alpha;
        }
      }
    } else {
      if (performance.now() - this.lastFaceDetectedTime > 600) {
        this.faceDetected = false;
        this.smoothedLandmarks = null;
      }
    }
  }

  startRenderLoop() {
    const loop = (timestamp) => {
      this.renderOverlay(timestamp);
      this.triggerDetection(timestamp);
      this.animationFrameId = requestAnimationFrame(loop);
    };
    this.animationFrameId = requestAnimationFrame(loop);
  }

  stopRenderLoop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  async triggerDetection(timestamp) {
    const hasMakeup = window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect();
    if (this.activeFilter === 'none' && !hasMakeup) return;
    if (!this.isModelLoaded || !this.faceMesh) return;
    if (!this.videoElement || this.videoElement.readyState < 2) return;
    if (this.isDetecting) return;

    const viewBooth = document.getElementById('view-booth');
    if ((viewBooth && viewBooth.classList.contains('hidden')) || this.videoElement.offsetParent === null) {
      return;
    }

    if (timestamp - this.lastProcessedTime >= this.processIntervalMs) {
      this.lastProcessedTime = timestamp;
      this.isDetecting = true;
      this.rawVideoWidth = this.videoElement.videoWidth;
      this.rawVideoHeight = this.videoElement.videoHeight;
      try {
        await this.faceMesh.send({ image: this.videoElement });
      } catch (err) {
        this.isDetecting = false;
      }
    }
  }

  renderOverlay(timestamp) {
    if (!this.canvasElement || !this.ctx || !this.videoElement) return;

    const viewBooth = document.getElementById('view-booth');
    if (viewBooth && viewBooth.classList.contains('hidden')) {
      return;
    }

    const width = this.canvasElement.clientWidth || 640;
    const height = this.canvasElement.clientHeight || 480;

    if (this.canvasElement.width !== width || this.canvasElement.height !== height) {
      this.canvasElement.width = width;
      this.canvasElement.height = height;
    }

    this.ctx.clearRect(0, 0, width, height);

    const hasMakeup = window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect();
    if (this.activeFilter === 'none' && !hasMakeup) return;

    const isMirrored = this.videoElement.classList.contains('mirrored');
    const vWidth = this.videoElement.videoWidth || 640;
    const vHeight = this.videoElement.videoHeight || 480;
    const mappingOpts = { mode: 'cover', vWidth, vHeight };

    if (this.faceDetected && this.smoothedLandmarks) {
      // 1. Vẽ trang điểm ảo OpenMakeup
      if (hasMakeup) {
        window.openMakeupManager.renderMakeup(this.ctx, this.smoothedLandmarks, width, height, isMirrored, mappingOpts);
      }

      // 2. Vẽ bộ lọc AR (2D hoặc 3D)
      if (this.activeFilter !== 'none') {
        this.drawARForLandmarks(
          this.ctx,
          this.smoothedLandmarks,
          width,
          height,
          isMirrored,
          timestamp,
          mappingOpts
        );
      }
    } else if (this.videoElement.readyState >= 2) {
      if (this.activeFilter !== 'none') {
        this.drawSimulatedAR(this.ctx, width, height, isMirrored, timestamp);
      }
    }
  }

  getFaceMetrics(landmarks, targetWidth, targetHeight, isMirrored, mappingOpts = {}) {
    let getPoint;

    if (mappingOpts.mode === 'crop' && mappingOpts.crop) {
      const { cropX, cropY, cropWidth, cropHeight, vWidth, vHeight } = mappingOpts.crop;
      getPoint = (idx) => {
        const pt = landmarks[idx];
        const rawPxX = pt.x * vWidth;
        const rawPxY = pt.y * vHeight;
        let x = ((rawPxX - cropX) / cropWidth) * targetWidth;
        const y = ((rawPxY - cropY) / cropHeight) * targetHeight;
        if (isMirrored) x = targetWidth - x;
        return { x, y, z: pt.z };
      };
    } else if (mappingOpts.mode === 'cover') {
      const vWidth = mappingOpts.vWidth || 640;
      const vHeight = mappingOpts.vHeight || 480;
      const scale = Math.max(targetWidth / vWidth, targetHeight / vHeight);
      const renderW = vWidth * scale;
      const renderH = vHeight * scale;
      const offX = (targetWidth - renderW) / 2;
      const offY = (targetHeight - renderH) / 2;

      getPoint = (idx) => {
        const pt = landmarks[idx];
        let x = offX + pt.x * renderW;
        const y = offY + pt.y * renderH;
        if (isMirrored) x = targetWidth - x;
        return { x, y, z: pt.z };
      };
    } else {
      getPoint = (idx) => {
        const pt = landmarks[idx];
        let x = pt.x * targetWidth;
        if (isMirrored) x = targetWidth - x;
        return { x, y: pt.y * targetHeight, z: pt.z };
      };
    }

    const topHead = getPoint(10);
    const chin = getPoint(152);
    const nose = getPoint(1);
    const noseBottom = getPoint(2);
    const leftCheek = getPoint(234);
    const rightCheek = getPoint(454);
    const leftEye = getPoint(33);
    const rightEye = getPoint(263);
    const midEyes = getPoint(168);
    const mouthTop = getPoint(0);
    const mouthBottom = getPoint(17);

    // Tính góc xoay đầu mượt mà, luôn dương theo hướng mắt màn hình để tránh lật ngược 180 độ khi lật gương
    const pEyeLeft = isMirrored ? rightEye : leftEye;
    const pEyeRight = isMirrored ? leftEye : rightEye;
    const eyeDeltaX = pEyeRight.x - pEyeLeft.x;
    const eyeDeltaY = pEyeRight.y - pEyeLeft.y;
    const rollAngle = Math.atan2(eyeDeltaY, eyeDeltaX);

    const faceWidth = Math.hypot(rightCheek.x - leftCheek.x, rightCheek.y - leftCheek.y);
    const faceHeight = Math.hypot(chin.x - topHead.x, chin.y - topHead.y);

    // Góc Euler trực tiếp từ tọa độ 3D của MediaPipe
    const rawLeftEye = landmarks[33];
    const rawRightEye = landmarks[263];
    const rawTopHead = landmarks[10];
    const rawChin = landmarks[152];

    const dX = rawRightEye.x - rawLeftEye.x;
    const dY = rawRightEye.y - rawLeftEye.y;
    const dZ = rawRightEye.z - rawLeftEye.z;
    const headRoll = Math.atan2(dY, dX);
    const headYaw = Math.atan2(dZ, Math.hypot(dX, dY));
    const headPitch = Math.atan2(rawChin.z - rawTopHead.z, Math.hypot(rawChin.x - rawTopHead.x, rawChin.y - rawTopHead.y));

    const headEuler = {
      x: Math.max(-0.4, Math.min(0.4, headPitch * 1.5)),
      y: Math.max(-0.4, Math.min(0.4, headYaw * 2.0)),
      z: headRoll
    };

    // Tính 3 góc quay 3D không gian (Pitch, Yaw, Roll)
    const yawAngle = ((nose.x - (pEyeLeft.x + pEyeRight.x) / 2) / faceWidth) * 1.5;
    const pitchAngle = ((nose.y - (midEyes.y + mouthTop.y) / 2) / faceHeight) * 1.6;

    return {
      topHead,
      chin,
      nose,
      noseBottom,
      leftCheek,
      rightCheek,
      leftEye,
      rightEye,
      pEyeLeft,
      pEyeRight,
      midEyes,
      mouthTop,
      mouthBottom,
      rollAngle,
      yawAngle,
      pitchAngle,
      headEuler,
      faceWidth,
      faceHeight
    };
  }

  drawImageAnchor(ctx, img, anchorPoint, faceWidth, scale, rollAngle, offsetY = 0) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const w = faceWidth * scale;
    const h = w * (img.naturalHeight / img.naturalWidth);
    ctx.save();
    ctx.translate(anchorPoint.x, anchorPoint.y + offsetY * faceWidth);
    ctx.rotate(rollAngle);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }

  /**
   * Kết xuất Mô Hình AR 3D thực thụ bằng Three.js WebGL Renderer
   */
  render3DModel(ctx, filterId, m, width, height, isMirrored) {
    if (!this.isThreeReady || !this.threeRenderer || !this.threeScene || !this.threeCamera) return false;

    // Cập nhật kích thước Three.js renderer (không chạm CSS DOM style)
    if (this.threeRenderer.domElement.width !== width || this.threeRenderer.domElement.height !== height) {
      this.threeRenderer.setSize(width, height, false);
      this.threeCamera.left = -width / 2;
      this.threeCamera.right = width / 2;
      this.threeCamera.top = height / 2;
      this.threeCamera.bottom = -height / 2;
      this.threeCamera.updateProjectionMatrix();
    }

    // Ẩn tất cả mô hình, chỉ bật mô hình đang chọn
    Object.values(this.threeModels).forEach((anchorGroup) => {
      if (anchorGroup) anchorGroup.visible = false;
    });

    const faceAnchor = this.threeModels[filterId];
    if (!faceAnchor) return false;

    faceAnchor.visible = true;

    // Chọn điểm neo theo cấu hình phụ kiện: 'topHead' cho mũ/vương miện/vịt, 'midEyes' cho kính/mặt nạ
    const config = this.accessoryConfigs && this.accessoryConfigs[filterId];
    const anchor = (config && config.anchorType === 'topHead') ? m.topHead : m.midEyes;

    // 1. Tọa độ neo của faceAnchor (chuyển đổi từ hệ tọa độ Canvas 2D sang Three.js 3D)
    const posX = anchor.x - width / 2;
    const posY = height / 2 - anchor.y;
    const posZ = m.nose.z ? m.nose.z * 120 : 0;
    faceAnchor.position.set(posX, posY, posZ);

    // 2. Co giãn theo tỷ lệ khuôn mặt thực tế (faceWidth)
    faceAnchor.scale.setScalar(m.faceWidth);

    // 3. Góc xoay 3 bậc tự do (Pitch, Yaw, Roll)
    // Sửa chuẩn xác các trục xoay:
    // - rotPitch: DƯƠNG (+) khi gật đầu cúi xuống để Three.js pitch xuống đúng chiều (đã bỏ dấu trừ sai trước đó)
    // - rotYaw: DƯƠNG (+) khi quay đầu sang phải để Three.js yaw sang phải đúng chiều
    // - rotRoll: -m.rollAngle để nghiêng đầu đồng bộ chiều với 2D Canvas
    const rotPitch = Math.max(-0.45, Math.min(0.45, m.pitchAngle * 0.9));
    const rotYaw = Math.max(-0.55, Math.min(0.55, m.yawAngle * 0.9));
    const rotRoll = -m.rollAngle;

    faceAnchor.rotation.set(rotPitch, rotYaw, rotRoll, 'YXZ');

    // Kết xuất khung hình 3D WebGL
    this.threeRenderer.render(this.threeScene, this.threeCamera);

    // Vẽ lớp WebGL 3D lên 2D Canvas
    ctx.drawImage(this.threeRenderer.domElement, 0, 0, width, height);
    return true;
  }

  renderFilterAsset(ctx, filterId, m, width = 640, height = 480, isMirrored = false) {
    // 1. Nếu là Bộ lọc AR 3D
    if (filterId.endsWith('-3d')) {
      const rendered = this.render3DModel(ctx, filterId, m, width, height, isMirrored);
      if (rendered) return;
    }

    // 2. Bộ lọc 2D Multi-Part AR (tải lười qua getAsset)
    switch (filterId) {
      case 'pixel-sunglasses':
        this.drawImageAnchor(ctx, this.getAsset('sunglasses-pixel'), m.midEyes, m.faceWidth, 1.34, m.rollAngle, 0);
        break;

      case 'dog-filter':
        {
          const earY = m.topHead.y - 0.12 * m.faceWidth;
          this.drawImageAnchor(ctx, this.getAsset('dog-left-ear'), { x: m.pEyeLeft.x, y: earY }, m.faceWidth, 0.60, m.rollAngle - 0.12, 0);
          this.drawImageAnchor(ctx, this.getAsset('dog-right-ear'), { x: m.pEyeRight.x, y: earY }, m.faceWidth, 0.60, m.rollAngle + 0.12, 0);
          this.drawImageAnchor(ctx, this.getAsset('dog-nose'), m.noseBottom, m.faceWidth, 0.52, m.rollAngle, 0);
          this.drawImageAnchor(ctx, this.getAsset('dog-tongue'), m.mouthBottom, m.faceWidth, 0.55, m.rollAngle, 0.08);
        }
        break;

      case 'cat-ears':
        this.drawImageAnchor(ctx, this.getAsset('cat-ears'), m.topHead, m.faceWidth, 1.28, m.rollAngle, -0.28);
        break;

      case 'devil-horns':
        this.drawImageAnchor(ctx, this.getAsset('devil-horns'), m.topHead, m.faceWidth, 1.38, m.rollAngle, -0.36);
        break;

      case 'angel-halo':
        this.drawImageAnchor(ctx, this.getAsset('angel-halo'), m.topHead, m.faceWidth, 1.34, m.rollAngle, -0.55);
        break;

      case 'flower-crown':
        this.drawImageAnchor(ctx, this.getAsset('flower-crown'), m.topHead, m.faceWidth, 1.28, m.rollAngle, -0.12);
        break;

      case 'coquette-bow':
        this.drawImageAnchor(ctx, this.getAsset('coquette-bow'), m.topHead, m.faceWidth, 0.95, m.rollAngle, -0.22);
        break;

      case 'cowboy-hat':
        this.drawImageAnchor(ctx, this.getAsset('cowboy-hat'), m.topHead, m.faceWidth, 1.62, m.rollAngle, -0.28);
        break;

      case 'heart-glasses':
        this.drawImageAnchor(ctx, this.getAsset('heart-glasses'), m.midEyes, m.faceWidth, 1.30, m.rollAngle, 0);
        break;

      case 'cyber-visor':
        this.drawImageAnchor(ctx, this.getAsset('cyber-visor'), m.midEyes, m.faceWidth, 1.34, m.rollAngle, 0);
        break;

      case 'party-clown':
        this.drawImageAnchor(ctx, this.getAsset('party-hat'), m.topHead, m.faceWidth, 0.82, m.rollAngle, -0.42);
        this.drawImageAnchor(ctx, this.getAsset('clown-nose'), m.noseBottom, m.faceWidth, 0.36, m.rollAngle, -0.02);
        break;

      case 'mustache':
        this.drawImageAnchor(ctx, this.getAsset('mustache'), m.mouthTop, m.faceWidth, 0.78, m.rollAngle, -0.05);
        break;

      case 'banuba-butterflies':
        this.drawImageAnchor(ctx, this.getAsset('banuba-butterflies'), m.topHead, m.faceWidth, 1.48, m.rollAngle, -0.15);
        break;

      case 'banana-hat':
        this.drawImageAnchor(ctx, this.getAsset('banana-hat'), m.topHead, m.faceWidth, 1.35, m.rollAngle, -0.32);
        break;
    }
  }

  drawARForLandmarks(ctx, landmarks, width, height, isMirrored, timestamp = 0, mappingOpts = {}) {
    const m = this.getFaceMetrics(landmarks, width, height, isMirrored, mappingOpts);
    this.renderFilterAsset(ctx, this.activeFilter, m, width, height, isMirrored);
  }

  drawSimulatedAR(ctx, width, height, isMirrored, timestamp) {
    const headCenterX = width * 0.5;
    const faceHeight = height * 0.38;
    const faceWidth = width * 0.32;

    const simulatedMetrics = {
      topHead: { x: headCenterX, y: height * 0.32 },
      chin: { x: headCenterX, y: height * 0.70 },
      nose: { x: headCenterX, y: height * 0.52, z: 0 },
      noseBottom: { x: headCenterX, y: height * 0.55 },
      leftCheek: { x: width * 0.34, y: height * 0.56 },
      rightCheek: { x: width * 0.66, y: height * 0.56 },
      leftEye: { x: width * 0.42, y: height * 0.45 },
      rightEye: { x: width * 0.58, y: height * 0.45 },
      pEyeLeft: { x: width * 0.42, y: height * 0.45 },
      pEyeRight: { x: width * 0.58, y: height * 0.45 },
      midEyes: { x: headCenterX, y: height * 0.45 },
      mouthTop: { x: headCenterX, y: height * 0.60 },
      mouthBottom: { x: headCenterX, y: height * 0.63 },
      rollAngle: 0,
      yawAngle: 0,
      pitchAngle: 0,
      faceWidth,
      faceHeight
    };

    this.renderFilterAsset(ctx, this.activeFilter, simulatedMetrics, width, height, isMirrored);
  }

  bakeToCapturedCanvas(targetCanvas, isMirrored = false, cropInfo = null) {
    const hasMakeup = window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect();
    if (this.activeFilter === 'none' && !hasMakeup) return;

    const ctx = targetCanvas.getContext('2d');
    const width = targetCanvas.width;
    const height = targetCanvas.height;

    const mappingOpts = cropInfo ? { mode: 'crop', crop: cropInfo } : { mode: 'direct' };

    if (this.faceDetected && this.smoothedLandmarks) {
      // 1. Nướng lớp Trang điểm OpenMakeup
      if (hasMakeup) {
        window.openMakeupManager.renderMakeup(ctx, this.smoothedLandmarks, width, height, isMirrored, mappingOpts);
      }

      // 2. Nướng lớp AR Filter (2D hoặc 3D Three.js)
      if (this.activeFilter !== 'none') {
        this.drawARForLandmarks(
          ctx,
          this.smoothedLandmarks,
          width,
          height,
          isMirrored,
          performance.now(),
          mappingOpts
        );
      }
    } else {
      if (this.activeFilter !== 'none') {
        this.drawSimulatedAR(ctx, width, height, isMirrored, performance.now());
      }
    }
  }
}

// Khởi tạo đối tượng toàn cục
window.arFilterManager = new ARFilterManager();
