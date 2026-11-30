/**
 * Main Application Orchestrator for Photobooth Web
 * Coordinates camera, filter manager, sticker layer, DOM controls, and export.
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Managers
  const camera = window.cameraManager;
  const filters = window.filterManager;
  const renderer = window.stripRenderer;
  const sound = window.soundEffects;

  // Initialize Sticker Manager with DOM overlay
  const stickerOverlay = document.getElementById('sticker-overlay-layer');
  window.stickerManager = new StickerManager('sticker-overlay-layer');
  const stickers = window.stickerManager;

  // App State
  let currentStep = 'booth'; // 'booth' or 'decorate'
  let activeSlot = 0;

  // DOM Elements - Navigation & Views
  const viewBooth = document.getElementById('view-booth');
  const viewDecorate = document.getElementById('view-decorate');
  const btnProceedToDecorate = document.getElementById('btn-proceed-decorate');
  const btnBackToBooth = document.getElementById('btn-back-to-booth');
  const stepPillBooth = document.getElementById('step-pill-booth');
  const stepPillDecorate = document.getElementById('step-pill-decorate');
  const slotsCountPill = document.getElementById('slots-count-pill');

  // DOM Elements - Booth Controls
  const btnCaptureSlider = document.getElementById('btn-capture-slider');
  const labelModeSingle = document.getElementById('label-mode-single');
  const labelModeSeq = document.getElementById('label-mode-seq');
  const btnSnapLiveGif = document.getElementById('btn-snap-live-gif');
  const btnFlip = document.getElementById('btn-toggle-mirror');
  const btnSound = document.getElementById('btn-toggle-sound');
  const selectCamera = document.getElementById('camera-select');
  const selectTimer = document.getElementById('select-timer');
  const modeButtons = document.querySelectorAll('.mode-btn');
  const slotsContainer = document.getElementById('booth-slots-strip');
  const fileUploadInput = document.getElementById('file-upload-input');
  const btnUploadPhotos = document.getElementById('btn-upload-photos');
  const btnSamplePhotosFallback = document.getElementById('btn-sample-photos-fallback');
  const btnUploadFallback = document.getElementById('btn-upload-fallback');
  const dropZone = document.getElementById('booth-viewfinder');

  // DOM Elements - Decorate Controls
  const interactiveStrip = document.getElementById('interactive-strip');
  const stripHeaderEl = document.getElementById('strip-header-text');
  const stripFooterTitleEl = document.getElementById('strip-footer-title');
  const stripFooterDateEl = document.getElementById('strip-footer-date');
  const stripPhotosContainer = document.getElementById('strip-photos-container');

  // Decorate Tabs
  const decorateTabBtns = document.querySelectorAll('.sidebar-tab-btn');
  const decorateTabPanes = document.querySelectorAll('.tab-pane');

  // Filter Presets & Sliders
  const filterGrid = document.getElementById('filter-presets-grid');
  const sliderBrightness = document.getElementById('slider-brightness');
  const sliderContrast = document.getElementById('slider-contrast');
  const sliderSaturation = document.getElementById('slider-saturation');
  const sliderWarmth = document.getElementById('slider-warmth');
  const sliderGrain = document.getElementById('slider-grain');
  const sliderBloom = document.getElementById('slider-bloom');
  const btnResetAdjustments = document.getElementById('btn-reset-adjustments');

  // Frame Settings
  const framePresetsGrid = document.getElementById('frame-presets-grid');
  const inputCustomColor = document.getElementById('input-custom-frame-color');
  const sliderPadding = document.getElementById('slider-frame-padding');
  const sliderGap = document.getElementById('slider-frame-gap');
  const sliderCornerRadius = document.getElementById('slider-photo-radius');
  const inputHeaderText = document.getElementById('input-header-text');
  const inputFooterText = document.getElementById('input-footer-text');
  const inputDateStamp = document.getElementById('input-date-stamp');
  const toggleShowDate = document.getElementById('toggle-show-date');
  const selectFontFamily = document.getElementById('select-font-family');
  const inputTextColor = document.getElementById('input-text-color');

  // Sticker Catalog
  const stickerCategoryBtns = document.querySelectorAll('.sticker-cat-btn');
  const stickerCatalogGrid = document.getElementById('sticker-catalog-grid');
  const inputCustomSticker = document.getElementById('input-custom-sticker');
  const btnUploadSticker = document.getElementById('btn-upload-sticker');
  const btnClearStickers = document.getElementById('btn-clear-stickers');
  const stickerToolbar = document.getElementById('selected-sticker-toolbar');
  const btnStickerDelete = document.getElementById('btn-tool-delete');
  const btnStickerForward = document.getElementById('btn-tool-forward');
  const btnStickerBackward = document.getElementById('btn-tool-backward');
  const btnStickerDuplicate = document.getElementById('btn-tool-duplicate');

  // Export Actions
  const btnDownloadPng = document.getElementById('btn-download-png');
  const btnDownloadGif = document.getElementById('btn-download-gif');
  const gifProgressContainer = document.getElementById('gif-progress-container');
  const gifProgressBar = document.getElementById('gif-progress-bar');
  const gifProgressText = document.getElementById('gif-progress-text');
  const btnCopyClipboard = document.getElementById('btn-copy-clipboard');
  const btnPrint = document.getElementById('btn-print');
  const exportHiddenCanvas = document.getElementById('export-composite-canvas');

  // Modal Live GIF Preview
  const modalGifPreview = document.getElementById('modal-gif-preview');
  const modalGifImg = document.getElementById('modal-gif-img');
  const btnCloseGifModal = document.getElementById('btn-close-gif-modal');
  const btnModalDownloadGif = document.getElementById('btn-modal-download-gif');
  const btnModalInsertSlot = document.getElementById('btn-modal-insert-slot');
  let currentLiveGif = null;

  // Toast
  const toastEl = document.getElementById('toast-notification');
  let toastHideTimer = null;
  let toastFadeTimer = null;

  function showToast(message, duration = 2500) {
    if (!toastEl) return;
    clearTimeout(toastHideTimer);
    clearTimeout(toastFadeTimer);
    toastEl.textContent = message;
    toastEl.classList.remove('hidden');
    void toastEl.offsetWidth;
    toastEl.classList.add('visible');
    toastHideTimer = setTimeout(() => {
      toastEl.classList.remove('visible');
      toastFadeTimer = setTimeout(() => toastEl.classList.add('hidden'), 300);
    }, duration);
  }

  // --- 1. BOOTH & CAMERA INITIALIZATION ---
  camera.init('webcam-video');

  // Initialize AR Face Filters Engine
  const ar = window.arFilterManager;
  if (ar) {
    ar.init(document.getElementById('webcam-video'), document.getElementById('ar-overlay-canvas'));
  }

  // AR Filter Drawer & Selection
  const btnOpenArDrawer = document.getElementById('btn-open-ar-drawer');
  const btnCloseArDrawer = document.getElementById('btn-close-ar-drawer');
  const arDrawerModal = document.getElementById('ar-drawer-modal');
  const arButtons = document.querySelectorAll('.ar-card-btn, .ar-pill-btn');

  if (btnOpenArDrawer && arDrawerModal) {
    btnOpenArDrawer.addEventListener('click', () => {
      arDrawerModal.classList.remove('hidden');
    });
  }

  if (btnCloseArDrawer && arDrawerModal) {
    btnCloseArDrawer.addEventListener('click', () => {
      arDrawerModal.classList.add('hidden');
    });
  }

  if (arDrawerModal) {
    arDrawerModal.addEventListener('click', (e) => {
      if (e.target === arDrawerModal) {
        arDrawerModal.classList.add('hidden');
      }
    });
  }

  arButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      arButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filterId = btn.dataset.ar;
      if (ar) {
        ar.setFilter(filterId);
        if (filterId !== 'none') {
          showToast(`Đã bật ${ar.getFilterName(filterId)} ✨`);
        } else {
          showToast('Đã tắt bộ lọc AR 🚫');
        }
      }
      if (arDrawerModal) {
        arDrawerModal.classList.add('hidden');
      }
    });
  });

  // ==================== OPENMAKEUP SDK VIRTUAL COSMETICS UI ====================
  const btnOpenMakeup = document.getElementById('btn-open-makeup');
  const btnCloseMakeup = document.getElementById('btn-close-makeup');
  const btnApplyMakeup = document.getElementById('btn-apply-makeup');
  const btnResetMakeup = document.getElementById('btn-reset-makeup');
  const makeupModal = document.getElementById('makeup-palette-modal');
  const makeupTriggerBadge = document.getElementById('makeup-trigger-badge');

  // Checkboxes
  const toggleLipstick = document.getElementById('toggle-makeup-lipstick');
  const toggleBlush = document.getElementById('toggle-makeup-blush');
  const toggleFoundation = document.getElementById('toggle-makeup-foundation');
  const toggleEyeliner = document.getElementById('toggle-makeup-eyeliner');

  // Groups
  const groupLipstick = document.getElementById('makeup-group-lipstick');
  const groupBlush = document.getElementById('makeup-group-blush');
  const groupFoundation = document.getElementById('makeup-group-foundation');
  const groupEyeliner = document.getElementById('makeup-group-eyeliner');

  // Sliders & Labels
  const sliderLipstick = document.getElementById('slider-lipstick-opacity');
  const valLipstick = document.getElementById('val-lipstick-opacity');
  const sliderBlush = document.getElementById('slider-blush-opacity');
  const valBlush = document.getElementById('val-blush-opacity');
  const sliderFoundation = document.getElementById('slider-foundation-opacity');
  const valFoundation = document.getElementById('val-foundation-opacity');
  const sliderEyeliner = document.getElementById('slider-eyeliner-opacity');
  const valEyeliner = document.getElementById('val-eyeliner-opacity');

  // Finish Buttons
  const btnFinishGlossy = document.getElementById('btn-finish-glossy');
  const btnFinishMatte = document.getElementById('btn-finish-matte');

  function syncMakeupUIFromManager() {
    const mk = window.openMakeupManager;
    if (!mk) return;

    // Trigger Badge
    if (makeupTriggerBadge) {
      if (mk.hasAnyActiveEffect()) {
        makeupTriggerBadge.textContent = 'Bật';
        makeupTriggerBadge.classList.add('active');
      } else {
        makeupTriggerBadge.textContent = 'Tắt';
        makeupTriggerBadge.classList.remove('active');
      }
    }

    // Lipstick
    if (toggleLipstick) toggleLipstick.checked = mk.lipstick.enabled;
    if (groupLipstick) groupLipstick.classList.toggle('disabled', !mk.lipstick.enabled);
    if (sliderLipstick) sliderLipstick.value = Math.round(mk.lipstick.opacity * 100);
    if (valLipstick) valLipstick.textContent = `${Math.round(mk.lipstick.opacity * 100)}%`;
    if (btnFinishGlossy && btnFinishMatte) {
      btnFinishGlossy.classList.toggle('active', mk.lipstick.finish === 'glossy');
      btnFinishMatte.classList.toggle('active', mk.lipstick.finish === 'matte');
    }
    document.querySelectorAll('.makeup-color-swatch[data-type="lipstick"]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color.toUpperCase() === mk.lipstick.color.toUpperCase());
    });

    // Blush
    if (toggleBlush) toggleBlush.checked = mk.blush.enabled;
    if (groupBlush) groupBlush.classList.toggle('disabled', !mk.blush.enabled);
    if (sliderBlush) sliderBlush.value = Math.round(mk.blush.opacity * 100);
    if (valBlush) valBlush.textContent = `${Math.round(mk.blush.opacity * 100)}%`;
    document.querySelectorAll('.makeup-color-swatch[data-type="blush"]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color.toUpperCase() === mk.blush.color.toUpperCase());
    });

    // Foundation
    if (toggleFoundation) toggleFoundation.checked = mk.foundation.enabled;
    if (groupFoundation) groupFoundation.classList.toggle('disabled', !mk.foundation.enabled);
    if (sliderFoundation) sliderFoundation.value = Math.round(mk.foundation.opacity * 100);
    if (valFoundation) valFoundation.textContent = `${Math.round(mk.foundation.opacity * 100)}%`;

    // Eyeliner
    if (toggleEyeliner) toggleEyeliner.checked = mk.eyeliner.enabled;
    if (groupEyeliner) groupEyeliner.classList.toggle('disabled', !mk.eyeliner.enabled);
    if (sliderEyeliner) sliderEyeliner.value = Math.round(mk.eyeliner.opacity * 100);
    if (valEyeliner) valEyeliner.textContent = `${Math.round(mk.eyeliner.opacity * 100)}%`;
    document.querySelectorAll('.makeup-color-swatch[data-type="eyeliner"]').forEach((sw) => {
      sw.classList.toggle('active', sw.dataset.color.toUpperCase() === mk.eyeliner.color.toUpperCase());
    });

    if (ar) ar.syncLoopState();
  }

  // Open/Close
  if (btnOpenMakeup && makeupModal) {
    btnOpenMakeup.addEventListener('click', () => {
      syncMakeupUIFromManager();
      makeupModal.classList.remove('hidden');
    });
  }

  if (btnCloseMakeup && makeupModal) {
    btnCloseMakeup.addEventListener('click', () => {
      makeupModal.classList.add('hidden');
    });
  }

  if (btnApplyMakeup && makeupModal) {
    btnApplyMakeup.addEventListener('click', () => {
      makeupModal.classList.add('hidden');
      if (window.openMakeupManager && window.openMakeupManager.hasAnyActiveEffect()) {
        showToast('Đã áp dụng bộ trang điểm OpenMakeup ✨');
      } else {
        showToast('Đã tắt trang điểm ảo');
      }
    });
  }

  if (makeupModal) {
    makeupModal.addEventListener('click', (e) => {
      if (e.target === makeupModal) {
        makeupModal.classList.add('hidden');
      }
    });
  }

  // Reset
  if (btnResetMakeup) {
    btnResetMakeup.addEventListener('click', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.resetAll();
        syncMakeupUIFromManager();
        showToast('Đã xóa toàn bộ trang điểm 💄');
      }
    });
  }

  // Preset Buttons
  document.querySelectorAll('.makeup-preset-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = btn.dataset.preset;
      if (window.openMakeupManager) {
        window.openMakeupManager.applyPreset(preset);
        syncMakeupUIFromManager();
        if (preset === 'none') {
          showToast('Đã xóa toàn bộ lớp trang điểm');
        } else {
          showToast(`Đã chọn phong cách: ${btn.textContent.trim()} ✨`);
        }
      }
    });
  });

  // Toggles
  if (toggleLipstick) {
    toggleLipstick.addEventListener('change', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.lipstick.enabled = toggleLipstick.checked;
        window.openMakeupManager.updateMasterState();
        syncMakeupUIFromManager();
      }
    });
  }

  if (toggleBlush) {
    toggleBlush.addEventListener('change', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.blush.enabled = toggleBlush.checked;
        window.openMakeupManager.updateMasterState();
        syncMakeupUIFromManager();
      }
    });
  }

  if (toggleFoundation) {
    toggleFoundation.addEventListener('change', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.foundation.enabled = toggleFoundation.checked;
        window.openMakeupManager.updateMasterState();
        syncMakeupUIFromManager();
      }
    });
  }

  if (toggleEyeliner) {
    toggleEyeliner.addEventListener('change', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.eyeliner.enabled = toggleEyeliner.checked;
        window.openMakeupManager.updateMasterState();
        syncMakeupUIFromManager();
      }
    });
  }

  // Finish (Lipstick)
  if (btnFinishGlossy) {
    btnFinishGlossy.addEventListener('click', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.lipstick.finish = 'glossy';
        window.openMakeupManager.saveSettings();
        syncMakeupUIFromManager();
      }
    });
  }

  if (btnFinishMatte) {
    btnFinishMatte.addEventListener('click', () => {
      if (window.openMakeupManager) {
        window.openMakeupManager.lipstick.finish = 'matte';
        window.openMakeupManager.saveSettings();
        syncMakeupUIFromManager();
      }
    });
  }

  // Swatches
  document.querySelectorAll('.makeup-color-swatch').forEach((sw) => {
    sw.addEventListener('click', () => {
      const type = sw.dataset.type;
      const color = sw.dataset.color;
      const mk = window.openMakeupManager;
      if (!mk) return;

      if (type === 'lipstick') {
        mk.lipstick.color = color;
        mk.lipstick.enabled = true;
      } else if (type === 'blush') {
        mk.blush.color = color;
        mk.blush.enabled = true;
      } else if (type === 'eyeliner') {
        mk.eyeliner.color = color;
        mk.eyeliner.enabled = true;
      }
      mk.updateMasterState();
      syncMakeupUIFromManager();
    });
  });

  // Sliders
  if (sliderLipstick) {
    sliderLipstick.addEventListener('input', () => {
      if (window.openMakeupManager) {
        const val = parseInt(sliderLipstick.value, 10);
        window.openMakeupManager.lipstick.opacity = val / 100;
        if (valLipstick) valLipstick.textContent = `${val}%`;
        window.openMakeupManager.saveSettings();
      }
    });
  }

  if (sliderBlush) {
    sliderBlush.addEventListener('input', () => {
      if (window.openMakeupManager) {
        const val = parseInt(sliderBlush.value, 10);
        window.openMakeupManager.blush.opacity = val / 100;
        if (valBlush) valBlush.textContent = `${val}%`;
        window.openMakeupManager.saveSettings();
      }
    });
  }

  if (sliderFoundation) {
    sliderFoundation.addEventListener('input', () => {
      if (window.openMakeupManager) {
        const val = parseInt(sliderFoundation.value, 10);
        window.openMakeupManager.foundation.opacity = val / 100;
        if (valFoundation) valFoundation.textContent = `${val}%`;
        window.openMakeupManager.saveSettings();
      }
    });
  }

  if (sliderEyeliner) {
    sliderEyeliner.addEventListener('input', () => {
      if (window.openMakeupManager) {
        const val = parseInt(sliderEyeliner.value, 10);
        window.openMakeupManager.eyeliner.opacity = val / 100;
        if (valEyeliner) valEyeliner.textContent = `${val}%`;
        window.openMakeupManager.saveSettings();
      }
    });
  }

  // Initial UI sync on load
  syncMakeupUIFromManager();

  // Render Booth Slots
  function renderBoothSlots() {
    if (!slotsContainer) return;
    slotsContainer.innerHTML = '';
    const total = camera.getRequiredSlots();

    for (let i = 0; i < total; i++) {
      const slotEl = document.createElement('div');
      slotEl.className = `booth-slot ${i === camera.activeSlotIndex ? 'active' : ''}`;
      slotEl.dataset.slot = i;

      const photo = camera.capturedPhotos[i];
      if (photo && photo.dataUrl) {
        slotEl.classList.add('filled');
        slotEl.innerHTML = `
          <img src="${photo.dataUrl}" alt="Ảnh ${i + 1}" />
          <div class="slot-badge">Ô #${i + 1}</div>
          <button type="button" class="btn-slot-retake" title="Chụp lại ô này">✕</button>
        `;

        slotEl.querySelector('.btn-slot-retake').addEventListener('click', (e) => {
          e.stopPropagation();
          camera.clearSlot(i);
          camera.activeSlotIndex = i;
          renderBoothSlots();
          updateProceedButton();
        });
      } else {
        slotEl.innerHTML = `
          <div class="empty-slot-placeholder">
            <span class="slot-num">${String(i + 1).padStart(2, '0')}</span>
            <span class="slot-hint">Trống · Chạm để chụp</span>
          </div>
        `;
      }

      slotEl.addEventListener('click', () => {
        camera.activeSlotIndex = i;
        document.querySelectorAll('.booth-slot').forEach((s, idx) => {
          s.classList.toggle('active', idx === i);
        });
      });

      slotsContainer.appendChild(slotEl);
    }

    updateProceedButton();
  }

  function updateProceedButton() {
    const filledCount = camera.capturedPhotos.filter(Boolean).length;
    const required = camera.getRequiredSlots();
    if (slotsCountPill) {
      slotsCountPill.textContent = `${filledCount}/${required}`;
      slotsCountPill.classList.toggle('ready', filledCount > 0);
    }
    if (btnProceedToDecorate) {
      const labelEl = document.getElementById('proceed-btn-label') || btnProceedToDecorate;
      if (filledCount > 0) {
        btnProceedToDecorate.classList.remove('disabled');
        btnProceedToDecorate.removeAttribute('disabled');
        labelEl.textContent = `Trang trí & Lưu ảnh (${filledCount}/${required})`;
      } else {
        btnProceedToDecorate.classList.add('disabled');
        btnProceedToDecorate.setAttribute('disabled', 'true');
        labelEl.textContent = `Trang trí & Lưu ảnh (0/${required})`;
      }
    }
  }

  // Mode Selection (khóa khi đang quay/chụp để tránh lệch số lượng ô)
  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isCapturingPhoto || camera.isCapturingSequence) return;
      modeButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const mode = btn.dataset.mode;
      camera.setMode(mode);
      renderBoothSlots();
      updateDecorateStripLayout();
    });
  });

  // Timer Selection
  if (selectTimer) {
    selectTimer.addEventListener('change', (e) => {
      camera.timerSeconds = parseInt(e.target.value, 10);
    });
  }

  // Mirror Toggle
  if (btnFlip) {
    btnFlip.addEventListener('click', () => {
      const isMirrored = camera.toggleMirror();
      btnFlip.classList.toggle('active', isMirrored);
      showToast(isMirrored ? 'Lật gương: BẬT ⇄' : 'Lật gương: TẮT');
    });
  }

  // Sound Toggle
  if (btnSound) {
    btnSound.addEventListener('click', () => {
      const enabled = sound.toggleSound();
      btnSound.classList.toggle('muted', !enabled);
      const labelEl = btnSound.querySelector('.btn-label');
      if (labelEl) {
        labelEl.textContent = enabled ? 'Âm thanh Bật' : 'Đã tắt âm';
      } else {
        btnSound.textContent = enabled ? 'Âm thanh Bật' : 'Đã tắt âm';
      }
      showToast(enabled ? 'Đã bật âm thanh 🔊' : 'Đã tắt âm thanh 🔇');
    });
  }

  // Camera Device Select
  if (selectCamera) {
    selectCamera.addEventListener('change', (e) => {
      if (e.target.value) {
        camera.startCamera(e.target.value);
      }
    });
  }

  // Quản lý Chế độ chụp qua Thanh trượt Ngày/Đêm (Lucian UX/UI Prompt #447)
  let isCapturingPhoto = false;

  function setCaptureBusyState(busy) {
    isCapturingPhoto = busy;
    if (btnCaptureSlider) btnCaptureSlider.classList.toggle('is-busy', busy);
    if (btnSnapLiveGif) btnSnapLiveGif.disabled = busy;
    modeButtons.forEach((b) => { b.disabled = busy; });
  }

  // Cập nhật giao diện khi chuyển chế độ (LÚC CHUYỂN TUYỆT ĐỐI KHÔNG CHỤP)
  function setCaptureMode(mode, showNotification = true) {
    const isSeq = (mode === 'seq');
    if (btnCaptureSlider) {
      btnCaptureSlider.setAttribute('aria-checked', String(isSeq));
      btnCaptureSlider.title = isSeq
        ? '🌙 Chụp liên tiếp: Bấm vào Mặt trăng để Bắt đầu Chụp (hoặc bấm Mặt trời để đổi sang 1 ảnh)'
        : '☀️ Chụp 1 ảnh: Bấm vào Mặt trời để Bắt đầu Chụp (hoặc bấm Mặt trăng để đổi sang liên tiếp)';
    }
    if (labelModeSingle) labelModeSingle.classList.toggle('active', !isSeq);
    if (labelModeSeq) labelModeSeq.classList.toggle('active', isSeq);

    if (showNotification) {
      showToast(isSeq ? '🌙 Đã đổi sang Chụp liên tiếp (Nhấn Mặt trăng để chụp)' : '☀️ Đã đổi sang Chụp 1 ảnh (Nhấn Mặt trời để chụp)', 1300);
    }
  }

  // Hàm Bấm Chụp chính thức (CHỈ KHI BẤM MỚI CHỤP)
  async function executeCapture() {
    if (isCapturingPhoto) return;

    const isSeq = btnCaptureSlider ? (btnCaptureSlider.getAttribute('aria-checked') === 'true') : false;
    setCaptureBusyState(true);

    try {
      if (isSeq) {
        showToast('🌙 Bắt đầu chụp dải liên tiếp... Hãy chuẩn bị tạo dáng! ✨', 1500);
        await camera.captureFullSequence(() => {
          renderBoothSlots();
        });
        if (camera.areAllSlotsFilled()) {
          showToast('Đã chụp xong tất cả các ô! Sẵn sàng trang trí 🎨');
        }
      } else {
        showToast('☀️ Bắt đầu chụp 1 ảnh... Hãy cười tươi nào! 📸', 1200);
        const success = await camera.captureSingle(camera.activeSlotIndex);
        if (success) {
          camera.activeSlotIndex = camera.getNextEmptySlot();
          renderBoothSlots();
        }
      }
    } catch (err) {
      console.error(err);
      showToast(err.message || 'Lỗi khi chụp ảnh');
    } finally {
      setCaptureBusyState(false);
    }
  }

  // Khi click vào thanh trượt: chuyển chế độ không chụp; bấm bên đang bật mới chụp
  if (btnCaptureSlider) {
    btnCaptureSlider.addEventListener('click', (e) => {
      if (isCapturingPhoto) return;
      const rect = btnCaptureSlider.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const targetMode = (clickX > rect.width * 0.5) ? 'seq' : 'single';
      const currentMode = (btnCaptureSlider.getAttribute('aria-checked') === 'true') ? 'seq' : 'single';

      if (targetMode !== currentMode) {
        setCaptureMode(targetMode, true);
      } else {
        executeCapture();
      }
    });
  }

  if (labelModeSingle) {
    labelModeSingle.addEventListener('click', () => {
      if (isCapturingPhoto) return;
      const currentMode = (btnCaptureSlider && btnCaptureSlider.getAttribute('aria-checked') === 'true') ? 'seq' : 'single';
      if (currentMode !== 'single') {
        setCaptureMode('single', true);
      } else {
        executeCapture();
      }
    });
  }

  if (labelModeSeq) {
    labelModeSeq.addEventListener('click', () => {
      if (isCapturingPhoto) return;
      const currentMode = (btnCaptureSlider && btnCaptureSlider.getAttribute('aria-checked') === 'true') ? 'seq' : 'single';
      if (currentMode !== 'seq') {
        setCaptureMode('seq', true);
      } else {
        executeCapture();
      }
    });
  }

  // Phím tắt Spacebar (chỉ chạy ở màn Booth khi không mở modal và không focus vào input/button) + Escape đóng modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      [arDrawerModal, makeupModal, modalGifPreview].forEach((m) => {
        if (m && !m.classList.contains('hidden')) m.classList.add('hidden');
      });
      return;
    }
    const openModal = document.querySelector('.modal-overlay:not(.hidden)');
    const tag = e.target && e.target.tagName;
    if (
      e.code === 'Space' &&
      currentStep === 'booth' &&
      !openModal &&
      !isCapturingPhoto &&
      !['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON', 'A'].includes(tag)
    ) {
      e.preventDefault();
      executeCapture();
    }
  });

  // Live GIF Capture (Quay 2.5s tạo ảnh động GIF trực tiếp)
  if (btnSnapLiveGif) {
    btnSnapLiveGif.addEventListener('click', async () => {
      if (isCapturingPhoto) return;
      setCaptureBusyState(true);
      showToast('Bắt đầu quay GIF 2.5s... Hãy tạo dáng nhé! 🎬', 1500);

      try {
        const gifResult = await camera.captureLiveGif();
        if (gifResult && gifResult.gifDataUrl) {
          currentLiveGif = gifResult;
          if (modalGifImg) modalGifImg.src = gifResult.gifDataUrl;
          if (modalGifPreview) modalGifPreview.classList.remove('hidden');
          showToast('Quay GIF hoàn tất! Bạn có thể xem và tải về 🎉');
        }
      } catch (err) {
        console.error(err);
        showToast(err.message || 'Lỗi khi quay GIF. Bạn thử lại nhé!');
      } finally {
        setCaptureBusyState(false);
      }
    });
  }

  // Nút đóng / Tải về / Dán vào ô cho Modal Live GIF
  const closeGifModal = () => {
    if (modalGifPreview) modalGifPreview.classList.add('hidden');
  };
  if (btnCloseGifModal) btnCloseGifModal.addEventListener('click', closeGifModal);
  if (modalGifPreview) {
    modalGifPreview.addEventListener('click', (e) => {
      if (e.target === modalGifPreview) closeGifModal();
    });
  }
  if (btnModalDownloadGif) {
    btnModalDownloadGif.addEventListener('click', () => {
      if (!currentLiveGif || !currentLiveGif.gifDataUrl) return;
      const dateStr = StripRenderer.getLocalDateString().replace(/\./g, '-');
      const a = document.createElement('a');
      a.href = currentLiveGif.gifDataUrl;
      a.download = `photobooth-live-${dateStr}.gif`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('Đã tải ảnh GIF trực tiếp về máy! 🎬✨');
    });
  }
  if (btnModalInsertSlot) {
    btnModalInsertSlot.addEventListener('click', () => {
      if (!currentLiveGif) return;
      const frameSrc = currentLiveGif.posterFrame || currentLiveGif.gifDataUrl;
      const slot = camera.activeSlotIndex < camera.getRequiredSlots()
        ? camera.activeSlotIndex
        : camera.getNextEmptySlot();
      camera.setSlotPhoto(slot, frameSrc);
      camera.activeSlotIndex = camera.getNextEmptySlot();
      renderBoothSlots();
      closeGifModal();
      showToast(`Đã dán khung hình vào Ô #${slot + 1}! 🖼️`);
    });
  }

  // Photo Upload Buttons & File Input
  const triggerFileUpload = () => {
    if (fileUploadInput) fileUploadInput.click();
  };

  if (btnUploadPhotos) btnUploadPhotos.addEventListener('click', triggerFileUpload);
  if (btnUploadFallback) btnUploadFallback.addEventListener('click', triggerFileUpload);

  if (fileUploadInput) {
    fileUploadInput.addEventListener('change', async (e) => {
      if (e.target.files && e.target.files.length > 0) {
        const count = await camera.loadUploadedFiles(e.target.files);
        renderBoothSlots();
        showToast(count > 0 ? `Đã tải lên ${count} ảnh thành công! ✨` : 'Vui lòng chọn tệp ảnh hợp lệ.');
        fileUploadInput.value = '';
      }
    });
  }

  // Sample Photos Generator
  if (btnSamplePhotosFallback) {
    btnSamplePhotosFallback.addEventListener('click', () => {
      camera.generateSamplePhotos();
      renderBoothSlots();
      showToast('Đã tải 4 ảnh mẫu siêu xinh! 🌸');
    });
  }

  // Drag and Drop Upload onto Viewfinder / Booth
  if (dropZone) {
    ['dragenter', 'dragover'].forEach((eventName) => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.add('drag-over');
      });
    });

    ['dragleave', 'drop'].forEach((eventName) => {
      dropZone.addEventListener(eventName, (e) => {
        e.preventDefault();
        dropZone.classList.remove('drag-over');
      });
    });

    dropZone.addEventListener('drop', async (e) => {
      if (e.dataTransfer && e.dataTransfer.files) {
        const count = await camera.loadUploadedFiles(e.dataTransfer.files);
        renderBoothSlots();
        if (count > 0) showToast(`Đã nhận ${count} ảnh thả vào!`);
      }
    });
  }

  // Step Transitions
  function switchToStep(step) {
    currentStep = step;
    if (stepPillBooth) stepPillBooth.classList.toggle('active', step === 'booth');
    if (stepPillDecorate) stepPillDecorate.classList.toggle('active', step === 'decorate');
    if (step === 'booth') {
      viewBooth.classList.remove('hidden');
      viewDecorate.classList.add('hidden');
    } else {
      viewBooth.classList.add('hidden');
      viewDecorate.classList.remove('hidden');
      updateDecorateStripLayout();
      updateDecoratePhotos();
      updateFrameStyles();
    }
    if (ar) ar.syncLoopState();
  }

  if (btnProceedToDecorate) {
    btnProceedToDecorate.addEventListener('click', () => switchToStep('decorate'));
  }
  if (btnBackToBooth) {
    btnBackToBooth.addEventListener('click', () => switchToStep('booth'));
  }
  if (stepPillBooth) {
    stepPillBooth.addEventListener('click', () => {
      if (currentStep === 'decorate') switchToStep('booth');
    });
  }

  // Listen to photo captures
  document.addEventListener('photoscaptured', () => {
    renderBoothSlots();
    if (currentStep === 'decorate') {
      updateDecoratePhotos();
    }
  });

  // Issue 5: Camera unavailable alert listener
  document.addEventListener('cameranotavailable', () => {
    showToast('Chưa có camera, bạn hãy tải ảnh từ máy hoặc nhấn "Dùng ảnh mẫu có sẵn" nhé! 🌸', 3500);
  });

  // --- 2. DECORATE & CUSTOMIZE VIEW ---

  // Decorate Sidebar Tabs
  decorateTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      decorateTabBtns.forEach((b) => b.classList.remove('active'));
      decorateTabPanes.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      const pane = document.getElementById(btn.dataset.pane);
      if (pane) pane.classList.add('active');
    });
  });

  // Update layout class on interactive-strip
  function updateDecorateStripLayout() {
    if (!interactiveStrip) return;
    interactiveStrip.classList.remove('layout-1-cut', 'layout-3-cut', 'layout-4-cut', 'layout-2x2');
    interactiveStrip.classList.add(`layout-${camera.currentMode}`);
  }

  // Cập nhật nhanh hiệu ứng màu/hạt/bloom tại chỗ khi kéo slider (không hủy & vẽ lại DOM ảnh)
  function updateDecorateFilterStyles() {
    if (!stripPhotosContainer) return;
    const filterCss = filters.buildFilterCss();
    const grainAmount = Math.max(filters.getPreset(filters.currentPreset).grain, filters.adjustments.grain / 100);
    const bloomAmount = Math.max(filters.getPreset(filters.currentPreset).bloom, filters.adjustments.bloom / 100);

    Array.from(stripPhotosContainer.children).forEach((slotEl, idx) => {
      const photo = camera.capturedPhotos[idx];
      if (!photo || !photo.dataUrl) return;

      const mainImg = slotEl.querySelector('img:not(.slot-bloom-overlay)');
      if (mainImg) mainImg.style.filter = filterCss;

      let grainDiv = slotEl.querySelector('.slot-grain-overlay');
      if (grainAmount > 0.05) {
        if (!grainDiv) {
          grainDiv = document.createElement('div');
          grainDiv.className = 'slot-grain-overlay';
          slotEl.appendChild(grainDiv);
        }
        grainDiv.style.opacity = Math.min(0.6, grainAmount * 1.2);
      } else if (grainDiv) {
        grainDiv.remove();
      }

      let bloomImg = slotEl.querySelector('.slot-bloom-overlay');
      if (bloomAmount > 0.05) {
        if (!bloomImg) {
          bloomImg = document.createElement('img');
          bloomImg.src = photo.dataUrl;
          bloomImg.alt = '';
          bloomImg.className = 'slot-bloom-overlay';
          slotEl.appendChild(bloomImg);
        }
        bloomImg.style.opacity = Math.min(0.5, bloomAmount * 1.2);
        bloomImg.style.filter = `blur(10px) brightness(1.2) ${filterCss}`;
      } else if (bloomImg) {
        bloomImg.remove();
      }
    });
  }

  // Update photos inside interactive strip
  function updateDecoratePhotos() {
    if (!stripPhotosContainer) return;
    stripPhotosContainer.innerHTML = '';
    const total = camera.getRequiredSlots();

    for (let i = 0; i < total; i++) {
      const photo = camera.capturedPhotos[i];
      const slotEl = document.createElement('div');
      slotEl.className = 'strip-photo-slot';
      slotEl.dataset.slot = i;

      if (photo && photo.dataUrl) {
        const img = document.createElement('img');
        img.src = photo.dataUrl;
        img.alt = `Photo ${i + 1}`;
        slotEl.appendChild(img);
      } else {
        slotEl.innerHTML = `<div class="empty-slot-text">Photo ${i + 1}</div>`;
      }

      stripPhotosContainer.appendChild(slotEl);
    }

    updateDecorateFilterStyles();
  }

  // Update frame visual styles (padding, gap, radius, colors, text)
  function updateFrameStyles() {
    if (!interactiveStrip) return;
    const s = renderer.frameSettings;

    // Background color / gradient
    if (s.isGradient && s.gradientColors) {
      interactiveStrip.style.background = `linear-gradient(135deg, ${s.gradientColors.join(', ')})`;
    } else {
      interactiveStrip.style.background = s.color;
    }

    // Paddings & Gaps via CSS variables
    interactiveStrip.style.setProperty('--frame-padding', `${s.padding}px`);
    interactiveStrip.style.setProperty('--frame-gap', `${s.gap}px`);
    interactiveStrip.style.setProperty('--photo-radius', `${s.cornerRadius}px`);
    interactiveStrip.style.setProperty('--frame-text-color', s.textColor);
    interactiveStrip.style.fontFamily = renderer.getFontFamilyString();

    // Text updates
    if (stripHeaderEl) {
      stripHeaderEl.textContent = s.headerText;
      stripHeaderEl.style.display = s.headerText ? 'block' : 'none';
      stripHeaderEl.style.color = s.textColor;
    }
    if (stripFooterTitleEl) {
      stripFooterTitleEl.textContent = s.footerText;
      stripFooterTitleEl.style.display = s.footerText ? 'block' : 'none';
      stripFooterTitleEl.style.color = s.textColor;
    }
    if (stripFooterDateEl) {
      stripFooterDateEl.textContent = s.showDate ? `♡ ${s.customDate} ♡` : '';
      stripFooterDateEl.style.display = s.showDate ? 'block' : 'none';
      stripFooterDateEl.style.color = s.textColor;
    }
  }

  // --- 3. FILTER PRESETS & ADJUSTMENTS ---

  // Build Filter Presets UI
  function renderFilterPresets() {
    if (!filterGrid) return;
    filterGrid.innerHTML = '';

    Object.values(FILTER_PRESETS).forEach((preset) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = `filter-preset-card ${filters.currentPreset === preset.id ? 'active' : ''}`;
      card.dataset.preset = preset.id;

      card.innerHTML = `
        <div class="preset-thumbnail" style="filter: ${preset.css};">
          <div class="thumb-mini-face">☻</div>
        </div>
        <div class="preset-label">${preset.name}</div>
        <span class="preset-badge">${preset.badge}</span>
      `;

      card.addEventListener('click', () => {
        filters.currentPreset = preset.id;
        document.querySelectorAll('.filter-preset-card').forEach((c) => {
          c.classList.toggle('active', c.dataset.preset === preset.id);
        });

        // Apply preset defaults to sliders
        sliderBrightness.value = preset.brightness;
        sliderContrast.value = preset.contrast;
        sliderSaturation.value = preset.saturation;
        sliderWarmth.value = 0;
        sliderGrain.value = Math.round(preset.grain * 100);
        sliderBloom.value = Math.round(preset.bloom * 100);

        filters.adjustments.brightness = preset.brightness;
        filters.adjustments.contrast = preset.contrast;
        filters.adjustments.saturation = preset.saturation;
        filters.adjustments.warmth = 0;
        filters.adjustments.grain = Math.round(preset.grain * 100);
        filters.adjustments.bloom = Math.round(preset.bloom * 100);

        updateAdjustmentsDisplay();
        updateDecorateFilterStyles();
      });

      filterGrid.appendChild(card);
    });
  }

  function updateAdjustmentsDisplay() {
    const bindVal = (sliderId, labelId, suffix = '') => {
      const s = document.getElementById(sliderId);
      const l = document.getElementById(labelId);
      if (s && l) l.textContent = `${s.value}${suffix}`;
    };
    bindVal('slider-brightness', 'val-brightness', '%');
    bindVal('slider-contrast', 'val-contrast', '%');
    bindVal('slider-saturation', 'val-saturation', '%');
    bindVal('slider-warmth', 'val-warmth');
    bindVal('slider-grain', 'val-grain', '%');
    bindVal('slider-bloom', 'val-bloom', '%');
  }

  // Adjustment Slider Events
  const onSliderChange = () => {
    filters.adjustments.brightness = parseFloat(sliderBrightness.value);
    filters.adjustments.contrast = parseFloat(sliderContrast.value);
    filters.adjustments.saturation = parseFloat(sliderSaturation.value);
    filters.adjustments.warmth = parseFloat(sliderWarmth.value);
    filters.adjustments.grain = parseFloat(sliderGrain.value);
    filters.adjustments.bloom = parseFloat(sliderBloom.value);

    updateAdjustmentsDisplay();
    updateDecorateFilterStyles();
  };

  [sliderBrightness, sliderContrast, sliderSaturation, sliderWarmth, sliderGrain, sliderBloom].forEach((slider) => {
    if (slider) slider.addEventListener('input', onSliderChange);
  });

  if (btnResetAdjustments) {
    btnResetAdjustments.addEventListener('click', () => {
      const preset = filters.getPreset(filters.currentPreset);
      sliderBrightness.value = preset.brightness;
      sliderContrast.value = preset.contrast;
      sliderSaturation.value = preset.saturation;
      sliderWarmth.value = 0;
      sliderGrain.value = Math.round(preset.grain * 100);
      sliderBloom.value = Math.round(preset.bloom * 100);
      onSliderChange();
      showToast('Đã đặt lại bộ lọc về mặc định');
    });
  }

  // --- 4. FRAME & TEXT CONTROLS ---

  // Build Frame Presets UI
  function renderFramePresets() {
    if (!framePresetsGrid) return;
    framePresetsGrid.innerHTML = '';

    Object.entries(renderer.framePresets).forEach(([id, preset]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `frame-preset-chip ${renderer.frameSettings.preset === id ? 'active' : ''}`;
      btn.dataset.preset = id;

      const swatch = document.createElement('span');
      swatch.className = 'frame-swatch';
      if (preset.isGradient) {
        swatch.style.background = `linear-gradient(135deg, ${preset.colors.join(', ')})`;
      } else {
        swatch.style.background = preset.bg;
      }

      btn.appendChild(swatch);
      btn.appendChild(document.createTextNode(preset.name));

      btn.addEventListener('click', () => {
        renderer.setFramePreset(id);
        document.querySelectorAll('.frame-preset-chip').forEach((c) => {
          c.classList.toggle('active', c.dataset.preset === id);
        });
        if (inputTextColor) inputTextColor.value = renderer.frameSettings.textColor;
        updateFrameStyles();
      });

      framePresetsGrid.appendChild(btn);
    });
  }

  if (inputCustomColor) {
    inputCustomColor.addEventListener('input', (e) => {
      renderer.setCustomColor(e.target.value);
      document.querySelectorAll('.frame-preset-chip').forEach((c) => c.classList.remove('active'));
      if (inputTextColor) inputTextColor.value = renderer.frameSettings.textColor;
      updateFrameStyles();
    });
  }

  // Spacing & Radius Sliders
  if (sliderPadding) {
    sliderPadding.addEventListener('input', (e) => {
      renderer.frameSettings.padding = parseInt(e.target.value, 10);
      const l = document.getElementById('val-frame-padding');
      if (l) l.textContent = `${e.target.value}px`;
      updateFrameStyles();
    });
  }

  if (sliderGap) {
    sliderGap.addEventListener('input', (e) => {
      renderer.frameSettings.gap = parseInt(e.target.value, 10);
      const l = document.getElementById('val-frame-gap');
      if (l) l.textContent = `${e.target.value}px`;
      updateFrameStyles();
    });
  }

  if (sliderCornerRadius) {
    sliderCornerRadius.addEventListener('input', (e) => {
      renderer.frameSettings.cornerRadius = parseInt(e.target.value, 10);
      const l = document.getElementById('val-photo-radius');
      if (l) l.textContent = `${e.target.value}px`;
      updateFrameStyles();
    });
  }

  // Text Inputs
  if (inputHeaderText) {
    inputHeaderText.addEventListener('input', (e) => {
      renderer.frameSettings.headerText = e.target.value;
      updateFrameStyles();
    });
  }

  if (inputFooterText) {
    inputFooterText.addEventListener('input', (e) => {
      renderer.frameSettings.footerText = e.target.value;
      updateFrameStyles();
    });
  }

  if (inputDateStamp) {
    inputDateStamp.addEventListener('input', (e) => {
      renderer.frameSettings.customDate = e.target.value;
      updateFrameStyles();
    });
  }

  if (toggleShowDate) {
    toggleShowDate.addEventListener('change', (e) => {
      renderer.frameSettings.showDate = e.target.checked;
      updateFrameStyles();
    });
  }

  if (selectFontFamily) {
    selectFontFamily.addEventListener('change', (e) => {
      renderer.frameSettings.fontFamily = e.target.value;
      updateFrameStyles();
    });
  }

  if (inputTextColor) {
    inputTextColor.addEventListener('input', (e) => {
      renderer.frameSettings.autoTextColor = false;
      renderer.frameSettings.textColor = e.target.value;
      updateFrameStyles();
    });
  }

  // --- 5. STICKERS & ICONS CATALOG ---

  let activeStickerCategory = 'all';

  function renderStickerCatalog() {
    if (!stickerCatalogGrid) return;
    stickerCatalogGrid.innerHTML = '';

    const filtered = STICKER_LIBRARY.filter((item) => {
      if (activeStickerCategory === 'all') return true;
      return item.category === activeStickerCategory;
    });

    filtered.forEach((item) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sticker-catalog-item';
      btn.title = `Click to add ${item.name}`;

      if (item.type === 'svg') {
        btn.innerHTML = `<div class="cat-svg-wrap">${item.svg}</div><span class="cat-name">${item.name}</span>`;
      } else if (item.type === 'emoji') {
        btn.innerHTML = `<span class="cat-emoji-wrap">${item.char}</span><span class="cat-name">${item.name}</span>`;
      } else if (item.type === 'stamp') {
        btn.innerHTML = `<span class="cat-stamp-wrap" style="background:${item.bg};color:${item.color}">${item.label}</span>`;
      }

      btn.addEventListener('click', () => {
        stickers.addSticker(item);
        showToast(`Đã dán ${item.name}! ✨`);
      });

      stickerCatalogGrid.appendChild(btn);
    });
  }

  stickerCategoryBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      stickerCategoryBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeStickerCategory = btn.dataset.category;
      renderStickerCatalog();
    });
  });

  // Custom Sticker Upload
  if (btnUploadSticker && inputCustomSticker) {
    btnUploadSticker.addEventListener('click', () => inputCustomSticker.click());
    inputCustomSticker.addEventListener('change', (e) => {
      if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        const reader = new FileReader();
        reader.onload = (evt) => {
          stickers.addCustomImageSticker(evt.target.result);
          showToast('Đã thêm sticker riêng của bạn! 🎨');
          inputCustomSticker.value = '';
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (btnClearStickers) {
    btnClearStickers.addEventListener('click', () => {
      if (stickers.stickers.length === 0) return;
      if (confirm('Bạn có chắc muốn xóa hết tất cả sticker trên dải ảnh không?')) {
        stickers.clearAll();
        showToast('Đã xóa sạch tất cả sticker');
      }
    });
  }

  // Selected Sticker Toolbar updates
  document.addEventListener('stickerselected', (e) => {
    const id = e.detail.stickerId;
    if (stickerToolbar) {
      if (id) {
        stickerToolbar.classList.remove('hidden');
      } else {
        stickerToolbar.classList.add('hidden');
      }
    }
  });

  if (btnStickerDelete) {
    btnStickerDelete.addEventListener('click', () => {
      if (stickers.selectedStickerId) {
        stickers.removeSticker(stickers.selectedStickerId);
      }
    });
  }

  if (btnStickerForward) {
    btnStickerForward.addEventListener('click', () => {
      if (stickers.selectedStickerId) {
        stickers.bringForward(stickers.selectedStickerId);
      }
    });
  }

  if (btnStickerBackward) {
    btnStickerBackward.addEventListener('click', () => {
      if (stickers.selectedStickerId) {
        stickers.sendBackward(stickers.selectedStickerId);
      }
    });
  }

  if (btnStickerDuplicate) {
    btnStickerDuplicate.addEventListener('click', () => {
      if (stickers.selectedStickerId) {
        stickers.duplicateSticker(stickers.selectedStickerId);
      }
    });
  }

  // --- 6. EXPORT, DOWNLOAD, COPY, PRINT ---

  async function generateExportComposite() {
    showToast('Đang kết xuất dải ảnh độ nét cao... ⏳', 1500);
    return await renderer.renderHighResComposite(
      exportHiddenCanvas,
      camera,
      filters,
      stickers
    );
  }

  if (btnDownloadPng) {
    btnDownloadPng.addEventListener('click', async () => {
      btnDownloadPng.disabled = true;
      try {
        const canvas = await generateExportComposite();
        const dateStr = new Date().toISOString().slice(0, 10);
        await renderer.downloadPNG(canvas, `anh-photobooth-${camera.currentMode}-${dateStr}.png`);
        showToast('Tải ảnh về máy thành công! 🎉');
      } catch (err) {
        console.error(err);
        showToast('Tải ảnh thất bại. Bạn vui lòng thử lại nhé.');
      } finally {
        btnDownloadPng.disabled = false;
      }
    });
  }

  // Xuất ảnh động GIF Life4Cuts Motion
  if (btnDownloadGif) {
    btnDownloadGif.addEventListener('click', async () => {
      btnDownloadGif.disabled = true;
      if (gifProgressContainer) gifProgressContainer.classList.remove('hidden');
      if (gifProgressBar) gifProgressBar.style.width = '0%';
      if (gifProgressText) gifProgressText.textContent = 'Đang khởi tạo các khung hình ảnh động...';

      try {
        const gifDataUrl = await renderer.generateAnimatedGif(
          camera.capturedPhotos,
          filters.currentPreset,
          filters.adjustments,
          (progress) => {
            const percent = Math.round(progress * 100);
            if (gifProgressBar) gifProgressBar.style.width = `${percent}%`;
            if (gifProgressText) gifProgressText.textContent = `Đang kết xuất GIF (${percent}%)...`;
          }
        );

        // Tự động tải xuống tệp GIF
        const dateStr = new Date().toISOString().slice(0, 10);
        const link = document.createElement('a');
        link.download = `photobooth-life4cuts-motion-${camera.currentMode}-${dateStr}.gif`;
        link.href = gifDataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('Tải ảnh động GIF thành công! 🎬🎉');
      } catch (err) {
        console.error(err);
        showToast(err.message || 'Tạo ảnh GIF thất bại. Bạn vui lòng thử lại nhé!');
      } finally {
        btnDownloadGif.disabled = false;
        if (gifProgressContainer) {
          setTimeout(() => gifProgressContainer.classList.add('hidden'), 1000);
        }
      }
    });
  }

  if (btnCopyClipboard) {
    btnCopyClipboard.addEventListener('click', async () => {
      btnCopyClipboard.disabled = true;
      try {
        const canvas = await generateExportComposite();
        await renderer.copyToClipboard(canvas);
        showToast('Đã sao chép dải ảnh vào bộ nhớ tạm! 📋✨');
      } catch (err) {
        console.warn(err);
        showToast('Không thể sao chép vào bộ nhớ tạm. Hãy dùng nút Tải ảnh về máy nhé!');
      } finally {
        btnCopyClipboard.disabled = false;
      }
    });
  }

  if (btnPrint) {
    btnPrint.addEventListener('click', async () => {
      try {
        const canvas = await generateExportComposite();
        renderer.printStrip(canvas);
      } catch (err) {
        console.error(err);
        showToast('In thất bại. Hãy dùng nút Tải ảnh về máy nhé.');
      }
    });
  }

  // Initialize UI components
  if (inputDateStamp) inputDateStamp.value = renderer.frameSettings.customDate;
  renderBoothSlots();
  renderFilterPresets();
  renderFramePresets();
  renderStickerCatalog();
  updateAdjustmentsDisplay();
  updateFrameStyles();
});
