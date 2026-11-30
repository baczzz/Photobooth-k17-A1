/**
 * Sticker catalog and interactive overlay manipulation engine
 * Supports dragging, scaling, rotating, layer reordering, and canvas rendering.
 */

const STICKER_LIBRARY = [
  // Hình vẽ SVG đáng yêu & Y2K
  {
    id: 'cat-ears',
    category: 'kawaii',
    name: 'Tai Mèo',
    type: 'svg',
    svg: `<svg viewBox="0 0 100 60" width="100" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 55 C12 30, 20 8, 38 14 C48 30, 44 48, 42 55 Z" fill="#FFAEC9" stroke="#FF5488" stroke-width="3"/>
      <path d="M20 50 C20 35, 24 20, 34 22 C39 32, 38 45, 36 50 Z" fill="#FFD1DC"/>
      <path d="M88 55 C88 30, 80 8, 62 14 C52 30, 56 48, 58 55 Z" fill="#FFAEC9" stroke="#FF5488" stroke-width="3"/>
      <path d="M80 50 C80 35, 76 20, 66 22 C61 32, 62 45, 64 50 Z" fill="#FFD1DC"/>
    </svg>`
  },
  {
    id: 'bunny-ears',
    category: 'kawaii',
    name: 'Tai Thỏ',
    type: 'svg',
    svg: `<svg viewBox="0 0 90 90" width="90" height="90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="28" cy="45" rx="14" ry="40" fill="#FFFFFF" stroke="#FFA6C9" stroke-width="3.5" transform="rotate(-12 28 45)"/>
      <ellipse cx="28" cy="45" rx="7" ry="28" fill="#FFD1DC" transform="rotate(-12 28 45)"/>
      <ellipse cx="62" cy="45" rx="14" ry="40" fill="#FFFFFF" stroke="#FFA6C9" stroke-width="3.5" transform="rotate(12 62 45)"/>
      <ellipse cx="62" cy="45" rx="7" ry="28" fill="#FFD1DC" transform="rotate(12 62 45)"/>
    </svg>`
  },
  {
    id: 'pink-bow',
    category: 'kawaii',
    name: 'Nơ Hồng Coquette',
    type: 'svg',
    svg: `<svg viewBox="0 0 100 80" width="100" height="80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M50 38 C32 12, 10 22, 12 45 C14 58, 38 48, 50 42 Z" fill="#FF69B4" stroke="#D11874" stroke-width="3"/>
      <path d="M50 38 C68 12, 90 22, 88 45 C86 58, 62 48, 50 42 Z" fill="#FF69B4" stroke="#D11874" stroke-width="3"/>
      <path d="M42 42 L25 75 C32 78, 40 68, 46 52 Z" fill="#FF479C" stroke="#D11874" stroke-width="2.5"/>
      <path d="M58 42 L75 75 C68 78, 60 68, 54 52 Z" fill="#FF479C" stroke="#D11874" stroke-width="2.5"/>
      <ellipse cx="50" cy="40" rx="9" ry="8" fill="#FF85C1" stroke="#D11874" stroke-width="3"/>
    </svg>`
  },
  {
    id: 'retro-sunglasses',
    category: 'retro',
    name: 'Kính Râm Y2K',
    type: 'svg',
    svg: `<svg viewBox="0 0 110 50" width="110" height="50" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M10 24 C10 16, 25 15, 48 18 C52 35, 38 44, 18 42 C12 40, 10 32, 10 24 Z" fill="#222222" stroke="#FF007F" stroke-width="3"/>
      <path d="M100 24 C100 16, 85 15, 62 18 C58 35, 72 44, 92 42 C98 40, 100 32, 100 24 Z" fill="#222222" stroke="#FF007F" stroke-width="3"/>
      <path d="M48 20 C52 18, 58 18, 62 20" stroke="#FF007F" stroke-width="3.5" stroke-linecap="round"/>
      <line x1="10" y1="20" x2="3" y2="15" stroke="#FF007F" stroke-width="3" stroke-linecap="round"/>
      <line x1="100" y1="20" x2="107" y2="15" stroke="#FF007F" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="26" cy="24" rx="10" ry="3" fill="rgba(255,255,255,0.4)" transform="rotate(-15 26 24)"/>
      <ellipse cx="84" cy="24" rx="10" ry="3" fill="rgba(255,255,255,0.4)" transform="rotate(-15 84 24)"/>
    </svg>`
  },
  {
    id: 'sparkle-star',
    category: 'kawaii',
    name: 'Ngôi Sao Lấp Lánh',
    type: 'svg',
    svg: `<svg viewBox="0 0 80 80" width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M40 5 Q40 40 5 40 Q40 40 40 75 Q40 40 75 40 Q40 40 40 5 Z" fill="#FFD700" stroke="#FFA500" stroke-width="2"/>
      <circle cx="40" cy="40" r="4" fill="#FFFFFF"/>
      <path d="M65 15 Q65 26 54 26 Q65 26 65 37 Q65 26 76 26 Q65 26 65 15 Z" fill="#FF69B4"/>
      <path d="M18 55 Q18 64 9 64 Q18 64 18 73 Q18 64 27 64 Q18 64 18 55 Z" fill="#00E5FF"/>
    </svg>`
  },
  {
    id: 'y2k-stars',
    category: 'retro',
    name: 'Sao Băng Cyber',
    type: 'svg',
    svg: `<svg viewBox="0 0 90 90" width="90" height="90" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M45 5 L53 35 L83 45 L53 55 L45 85 L37 55 L7 45 L37 35 Z" fill="#A78BFA" stroke="#7C3AED" stroke-width="3"/>
      <circle cx="45" cy="45" r="7" fill="#FFFFFF"/>
      <circle cx="20" cy="20" r="4" fill="#EC4899"/>
      <circle cx="75" cy="70" r="4" fill="#38BDF8"/>
    </svg>`
  },
  {
    id: 'cherry-pair',
    category: 'retro',
    name: 'Quả Cherry Đào',
    type: 'svg',
    svg: `<svg viewBox="0 0 80 80" width="80" height="80" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 48 C28 32, 38 18, 52 10 C50 25, 48 35, 54 48" stroke="#15803D" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M52 10 Q45 6 36 10 Q42 16 52 10 Z" fill="#22C55E" stroke="#15803D" stroke-width="1.5"/>
      <circle cx="25" cy="55" r="16" fill="#DC2626" stroke="#991B1B" stroke-width="2.5"/>
      <circle cx="21" cy="49" r="4" fill="#FFFFFF" opacity="0.75"/>
      <circle cx="56" cy="57" r="16" fill="#DC2626" stroke="#991B1B" stroke-width="2.5"/>
      <circle cx="52" cy="51" r="4" fill="#FFFFFF" opacity="0.75"/>
    </svg>`
  },
  {
    id: 'heart-wings',
    category: 'kawaii',
    name: 'Tim Thiên Thần',
    type: 'svg',
    svg: `<svg viewBox="0 0 110 70" width="110" height="70" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M55 24 C45 6, 20 10, 20 30 C20 48, 48 60, 55 68 C62 60, 90 48, 90 30 C90 10, 65 6, 55 24 Z" fill="#F43F5E" stroke="#BE123C" stroke-width="2.5"/>
      <path d="M25 32 C12 28, 2 15, 6 6 C16 6, 26 15, 30 25 Z" fill="#FDF2F8" stroke="#F43F5E" stroke-width="2"/>
      <path d="M85 32 C98 28, 108 15, 104 6 C94 6, 84 15, 80 25 Z" fill="#FDF2F8" stroke="#F43F5E" stroke-width="2"/>
      <circle cx="43" cy="24" r="3" fill="#FFFFFF" opacity="0.7"/>
    </svg>`
  },
  {
    id: 'blush-cheeks',
    category: 'kawaii',
    name: 'Má Hồng Xinh',
    type: 'svg',
    svg: `<svg viewBox="0 0 120 40" width="120" height="40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="25" cy="20" rx="18" ry="10" fill="#FF4D88" opacity="0.55"/>
      <ellipse cx="95" cy="20" rx="18" ry="10" fill="#FF4D88" opacity="0.55"/>
      <line x1="18" y1="18" x2="22" y2="24" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
      <line x1="25" y1="17" x2="29" y2="23" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
      <line x1="88" y1="18" x2="92" y2="24" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
      <line x1="95" y1="17" x2="99" y2="23" stroke="#E11D48" stroke-width="2" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'doodle-crown',
    category: 'kawaii',
    name: 'Vương Miện Nhỏ',
    type: 'svg',
    svg: `<svg viewBox="0 0 80 60" width="80" height="60" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 48 L15 22 L30 35 L40 12 L50 35 L65 22 L68 48 Z" fill="#FBBF24" stroke="#D97706" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="15" cy="20" r="3" fill="#EF4444"/>
      <circle cx="40" cy="10" r="3.5" fill="#3B82F6"/>
      <circle cx="65" cy="20" r="3" fill="#10B981"/>
      <rect x="14" y="44" width="52" height="6" rx="2" fill="#F59E0B"/>
    </svg>`
  },

  // Tem chữ Photobooth & Khẩu hiệu
  {
    id: 'stamp-life4cut',
    category: 'stamp',
    name: 'Ảnh 4 Ô Hàn Quốc',
    type: 'stamp',
    label: '인생네컷 ✦ ẢNH 4 Ô',
    bg: '#FF2E7E',
    color: '#FFFFFF'
  },
  {
    id: 'stamp-besties',
    category: 'stamp',
    name: 'Bạn Thân Mãi Mãi',
    type: 'stamp',
    label: '★ BẠN THÂN MÃI MÃI ★',
    bg: '#8B5CF6',
    color: '#FFFFFF'
  },
  {
    id: 'stamp-photobooth',
    category: 'stamp',
    name: 'Tiệm Chụp Ảnh 2026',
    type: 'stamp',
    label: 'TIỆM CHỤP ẢNH 2026',
    bg: '#0F172A',
    color: '#38BDF8'
  },
  {
    id: 'stamp-cutie',
    category: 'stamp',
    name: 'Siêu Đáng Yêu',
    type: 'stamp',
    label: '♡ 100% SIÊU ĐÁNG YÊU ♡',
    bg: '#EC4899',
    color: '#FFF1F2'
  },
  {
    id: 'stamp-smile',
    category: 'stamp',
    name: 'Cười Lên Nào',
    type: 'stamp',
    label: 'CƯỜI LÊN NÀO :D',
    bg: '#F59E0B',
    color: '#FFFFFF'
  },
  {
    id: 'stamp-sweet',
    category: 'stamp',
    name: 'Kỷ Niệm Ngọt Ngào',
    type: 'stamp',
    label: 'KỶ NIỆM NGỌT NGÀO 📸',
    bg: '#10B981',
    color: '#FFFFFF'
  },

  // Biểu tượng cảm xúc Emojis
  { id: 'emoji-heart', category: 'emoji', name: 'Trái Tim Hồng', type: 'emoji', char: '💖' },
  { id: 'emoji-sparkles', category: 'emoji', name: 'Lấp Lánh', type: 'emoji', char: '✨' },
  { id: 'emoji-ribbon', category: 'emoji', name: 'Nơ Xinh', type: 'emoji', char: '🎀' },
  { id: 'emoji-bear', category: 'emoji', name: 'Gấu Bông', type: 'emoji', char: '🧸' },
  { id: 'emoji-cat', category: 'emoji', name: 'Mèo Con', type: 'emoji', char: '🐱' },
  { id: 'emoji-flower', category: 'emoji', name: 'Hoa Anh Đào', type: 'emoji', char: '🌸' },
  { id: 'emoji-sunglasses', category: 'emoji', name: 'Kính Râm Ngầu', type: 'emoji', char: '🕶️' },
  { id: 'emoji-party', category: 'emoji', name: 'Pháo Giấy Tiệc', type: 'emoji', char: '🥳' },
  { id: 'emoji-camera', category: 'emoji', name: 'Máy Ảnh', type: 'emoji', char: '📸' },
  { id: 'emoji-cupcake', category: 'emoji', name: 'Bánh Cupcake', type: 'emoji', char: '🧁' },
  { id: 'emoji-letter', category: 'emoji', name: 'Thư Tình', type: 'emoji', char: '💌' },
  { id: 'emoji-star', category: 'emoji', name: 'Ngôi Sao', type: 'emoji', char: '⭐' },
  { id: 'emoji-lollipop', category: 'emoji', name: 'Kẹo Mút', type: 'emoji', char: '🍭' },
  { id: 'emoji-strawberry', category: 'emoji', name: 'Quả Dâu Tây', type: 'emoji', char: '🍓' },
  { id: 'emoji-butterfly', category: 'emoji', name: 'Bướm Xinh', type: 'emoji', char: '🦋' },
  { id: 'emoji-rabbit', category: 'emoji', name: 'Thỏ Con', type: 'emoji', char: '🐰' },
  { id: 'emoji-rainbow', category: 'emoji', name: 'Cầu Vồng', type: 'emoji', char: '🌈' },
  { id: 'emoji-dango', category: 'emoji', name: 'Bánh Dango', type: 'emoji', char: '🍡' },
  { id: 'emoji-crown', category: 'emoji', name: 'Vương Miện', type: 'emoji', char: '👑' },
  { id: 'emoji-peace', category: 'emoji', name: 'Tay Chữ V', type: 'emoji', char: '✌️' }
];

class StickerManager {
  constructor(overlayContainerId) {
    this.container = document.getElementById(overlayContainerId);
    this.stickers = []; // List of active sticker objects placed on the strip
    this.selectedStickerId = null;
    this.nextZIndex = 10;
    this.activeDrag = null; // tracking interaction
    this.cachedImageElements = new Map(); // for canvas rendering

    this.initEvents();
  }

  setContainer(container) {
    this.container = container;
  }

  /**
   * Add a sticker to the active overlay
   */
  addSticker(stickerDef, customProps = {}) {
    const id = 'sticker_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    const containerRect = this.container ? this.container.getBoundingClientRect() : { width: 320, height: 600 };

    let defaultWidth = customProps.width || (stickerDef.type === 'emoji' ? 56 : 80);
    let defaultHeight = customProps.height || (stickerDef.type === 'emoji' ? 56 : 70);

    // Tự động đo chính xác bề rộng nhãn tem chữ để không bị cắt mất chữ khi xuất ảnh PNG
    if (!customProps.width && stickerDef.type === 'stamp') {
      const mCanvas = document.createElement('canvas');
      const mCtx = mCanvas.getContext('2d');
      mCtx.font = '800 12px "Plus Jakarta Sans", -apple-system, sans-serif';
      const labelText = stickerDef.label || '';
      const measured = mCtx.measureText(labelText).width + labelText.length * 1 + 32; // padding + letter-spacing
      defaultWidth = Math.max(120, Math.ceil(measured));
      defaultHeight = customProps.height || 34;
    }

    // Default position near center of strip
    const defaultX = customProps.x !== undefined ? customProps.x : Math.max(8, containerRect.width / 2 - defaultWidth / 2);
    const defaultY = customProps.y !== undefined ? customProps.y : Math.max(8, containerRect.height / 2 - defaultHeight / 2);

    const stickerObj = {
      id,
      defId: stickerDef.id,
      type: stickerDef.type,
      name: stickerDef.name,
      x: defaultX,
      y: defaultY,
      width: defaultWidth,
      height: defaultHeight,
      rotation: customProps.rotation !== undefined ? customProps.rotation : (Math.random() * 20 - 10),
      scale: customProps.scale || 1,
      zIndex: ++this.nextZIndex,
      data: stickerDef
    };

    this.stickers.push(stickerObj);
    this.renderStickerDOM(stickerObj);
    this.selectSticker(stickerObj.id);

    if (window.soundEffects) {
      window.soundEffects.playPop();
    }

    return stickerObj;
  }

  /**
   * Adds a user-uploaded image sticker (downscaled to max 512px for crisp low-memory rendering)
   */
  addCustomImageSticker(dataUrl) {
    const img = new Image();
    img.onload = () => {
      let src = dataUrl;
      const maxUploadDim = 512;
      if (img.width > maxUploadDim || img.height > maxUploadDim) {
        const ratio = Math.min(maxUploadDim / img.width, maxUploadDim / img.height);
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * ratio);
        c.height = Math.round(img.height * ratio);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        src = c.toDataURL('image/png');
      }

      const maxDim = 100;
      const scale = Math.min(maxDim / img.width, maxDim / img.height);
      const w = Math.round(img.width * scale);
      const h = Math.round(img.height * scale);

      const stickerDef = {
        id: 'custom_' + Date.now(),
        category: 'custom',
        name: 'My Sticker',
        type: 'image',
        src,
        naturalWidth: img.width,
        naturalHeight: img.height
      };

      this.addSticker(stickerDef, { width: w, height: h });
    };
    img.src = dataUrl;
  }

  /**
   * Renders the interactive DOM element for a sticker
   */
  renderStickerDOM(sticker) {
    if (!this.container) return;

    let el = document.getElementById(sticker.id);
    if (!el) {
      el = document.createElement('div');
      el.id = sticker.id;
      el.className = 'sticker-item';
      this.container.appendChild(el);

      // Inner content container
      const contentEl = document.createElement('div');
      contentEl.className = 'sticker-content';
      el.appendChild(contentEl);

      // Rotate handle
      const rotateHandle = document.createElement('div');
      rotateHandle.className = 'sticker-handle handle-rotate';
      rotateHandle.title = 'Rotate sticker';
      rotateHandle.innerHTML = '↻';
      el.appendChild(rotateHandle);

      // Resize handle
      const resizeHandle = document.createElement('div');
      resizeHandle.className = 'sticker-handle handle-resize';
      resizeHandle.title = 'Resize sticker';
      resizeHandle.innerHTML = '⤡';
      el.appendChild(resizeHandle);

      // Delete handle
      const deleteHandle = document.createElement('div');
      deleteHandle.className = 'sticker-handle handle-delete';
      deleteHandle.title = 'Delete sticker';
      deleteHandle.innerHTML = '✕';
      el.appendChild(deleteHandle);

      // Layer ordering buttons
      const orderControls = document.createElement('div');
      orderControls.className = 'sticker-quick-actions';
      orderControls.innerHTML = `
        <button type="button" class="order-btn btn-forward" title="Bring to Front">▲</button>
        <button type="button" class="order-btn btn-backward" title="Send to Back">▼</button>
        <button type="button" class="order-btn btn-dup" title="Duplicate">⧉</button>
      `;
      el.appendChild(orderControls);

      // Event listeners for handles
      deleteHandle.addEventListener('click', (e) => {
        e.stopPropagation();
        this.removeSticker(sticker.id);
      });

      orderControls.querySelector('.btn-forward').addEventListener('click', (e) => {
        e.stopPropagation();
        this.bringForward(sticker.id);
      });
      orderControls.querySelector('.btn-backward').addEventListener('click', (e) => {
        e.stopPropagation();
        this.sendBackward(sticker.id);
      });
      orderControls.querySelector('.btn-dup').addEventListener('click', (e) => {
        e.stopPropagation();
        this.duplicateSticker(sticker.id);
      });
    }

    // Populate visual content
    const content = el.querySelector('.sticker-content');
    if (sticker.type === 'svg') {
      content.innerHTML = sticker.data.svg;
    } else if (sticker.type === 'emoji') {
      content.innerHTML = `<span class="emoji-text">${sticker.data.char}</span>`;
    } else if (sticker.type === 'stamp') {
      content.innerHTML = `<div class="stamp-badge" style="background:${sticker.data.bg};color:${sticker.data.color}">${sticker.data.label}</div>`;
    } else if (sticker.type === 'image') {
      content.innerHTML = `<img src="${sticker.data.src}" draggable="false" alt="sticker" />`;
    }

    this.updateStickerTransform(sticker);
  }

  updateStickerTransform(sticker) {
    const el = document.getElementById(sticker.id);
    if (!el) return;

    el.style.left = `${sticker.x}px`;
    el.style.top = `${sticker.y}px`;
    el.style.width = `${sticker.width}px`;
    el.style.height = `${sticker.height}px`;
    el.style.zIndex = sticker.zIndex;
    el.style.transform = `rotate(${sticker.rotation}deg) scale(${sticker.scale})`;

    if (this.selectedStickerId === sticker.id) {
      el.classList.add('selected');
    } else {
      el.classList.remove('selected');
    }
  }

  selectSticker(id) {
    this.selectedStickerId = id;
    this.stickers.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) {
        if (s.id === id) {
          el.classList.add('selected');
        } else {
          el.classList.remove('selected');
        }
      }
    });

    // Fire custom event
    const event = new CustomEvent('stickerselected', { detail: { stickerId: id } });
    document.dispatchEvent(event);
  }

  deselectAll() {
    this.selectedStickerId = null;
    this.stickers.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) el.classList.remove('selected');
    });
    const event = new CustomEvent('stickerselected', { detail: { stickerId: null } });
    document.dispatchEvent(event);
  }

  getSticker(id) {
    return this.stickers.find((s) => s.id === id);
  }

  removeSticker(id) {
    const index = this.stickers.findIndex((s) => s.id === id);
    if (index !== -1) {
      this.stickers.splice(index, 1);
      const cached = this.cachedImageElements.get(id);
      if (cached && cached.src && cached.src.startsWith('blob:')) {
        URL.revokeObjectURL(cached.src);
      }
      this.cachedImageElements.delete(id);
      const el = document.getElementById(id);
      if (el) el.remove();
      if (this.selectedStickerId === id) {
        this.deselectAll();
      }
    }
  }

  clearAll() {
    this.stickers.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) el.remove();
    });
    this.cachedImageElements.forEach((img) => {
      if (img && img.src && img.src.startsWith('blob:')) {
        URL.revokeObjectURL(img.src);
      }
    });
    this.cachedImageElements.clear();
    this.stickers = [];
    this.deselectAll();
  }

  bringForward(id) {
    const s = this.getSticker(id);
    if (!s) return;
    s.zIndex = ++this.nextZIndex;
    const el = document.getElementById(id);
    if (el) el.style.zIndex = s.zIndex;
  }

  sendBackward(id) {
    const s = this.getSticker(id);
    if (!s) return;
    const minZ = Math.min(...this.stickers.map((st) => st.zIndex), 10);
    s.zIndex = Math.max(1, minZ - 1);
    const el = document.getElementById(id);
    if (el) el.style.zIndex = s.zIndex;
  }

  duplicateSticker(id) {
    const s = this.getSticker(id);
    if (!s) return;
    const copy = {
      x: s.x + 20,
      y: s.y + 20,
      width: s.width,
      height: s.height,
      rotation: s.rotation,
      scale: s.scale
    };
    return this.addSticker(s.data, copy);
  }

  /**
   * Setup drag, resize, rotate mouse and touch handlers
   */
  initEvents() {
    // Mouse down / Touch start on container
    const onStart = (e) => {
      const target = e.target;

      // Issue 7: Multi-touch pinch-to-zoom & rotate on mobile/tablets
      if (e.touches && e.touches.length === 2) {
        const touchedStickerEl = target.closest('.sticker-item');
        const s = touchedStickerEl ? this.getSticker(touchedStickerEl.id) : (this.selectedStickerId ? this.getSticker(this.selectedStickerId) : null);
        if (s) {
          e.preventDefault();
          this.selectSticker(s.id);
          const t1 = e.touches[0];
          const t2 = e.touches[1];
          const dist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
          const angle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * (180 / Math.PI);
          const midX = (t1.clientX + t2.clientX) / 2;
          const midY = (t1.clientY + t2.clientY) / 2;
          this.activeDrag = {
            type: 'pinch-rotate',
            sticker: s,
            startDist: dist,
            startAngle: angle,
            startScale: s.scale,
            startRotation: s.rotation,
            startMidX: midX,
            startMidY: midY,
            startX: s.x,
            startY: s.y
          };
          return;
        }
      }

      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      // Handle rotate
      if (target.closest('.handle-rotate')) {
        e.preventDefault();
        e.stopPropagation();
        const stickerEl = target.closest('.sticker-item');
        const s = this.getSticker(stickerEl.id);
        if (!s) return;
        const rect = stickerEl.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;
        this.activeDrag = {
          type: 'rotate',
          sticker: s,
          centerX,
          centerY,
          initialAngle: s.rotation,
          startPointerAngle: Math.atan2(clientY - centerY, clientX - centerX) * (180 / Math.PI)
        };
        return;
      }

      // Handle resize
      if (target.closest('.handle-resize')) {
        e.preventDefault();
        e.stopPropagation();
        const stickerEl = target.closest('.sticker-item');
        const s = this.getSticker(stickerEl.id);
        if (!s) return;
        this.activeDrag = {
          type: 'resize',
          sticker: s,
          startX: clientX,
          startY: clientY,
          initialWidth: s.width,
          initialHeight: s.height
        };
        return;
      }

      // Handle sticker item drag
      const stickerEl = target.closest('.sticker-item');
      if (stickerEl && !target.closest('.sticker-handle') && !target.closest('.order-btn')) {
        e.preventDefault();
        const s = this.getSticker(stickerEl.id);
        if (!s) return;
        this.selectSticker(s.id);
        this.activeDrag = {
          type: 'drag',
          sticker: s,
          startX: clientX,
          startY: clientY,
          initialX: s.x,
          initialY: s.y
        };
        return;
      }

      // Chỉ bỏ chọn khi bấm vào khoảng trống trên vùng xem trước dải ảnh (giữ nguyên khi bấm thanh công cụ / sidebar)
      if (!stickerEl && target.closest('.strip-viewport') && !target.closest('#selected-sticker-toolbar')) {
        this.deselectAll();
      }
    };

    // Mouse move / Touch move
    const onMove = (e) => {
      if (!this.activeDrag) return;
      e.preventDefault();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      const clientY = e.touches ? e.touches[0].clientY : e.clientY;

      const { type, sticker } = this.activeDrag;

      // Issue 7: Multi-touch pinch-to-zoom & two-finger rotate move handler
      if (type === 'pinch-rotate' && e.touches && e.touches.length === 2 && this.activeDrag.startDist > 0) {
        const t1 = e.touches[0];
        const t2 = e.touches[1];
        const currentDist = Math.hypot(t2.clientX - t1.clientX, t2.clientY - t1.clientY);
        const currentAngle = Math.atan2(t2.clientY - t1.clientY, t2.clientX - t1.clientX) * (180 / Math.PI);
        const midX = (t1.clientX + t2.clientX) / 2;
        const midY = (t1.clientY + t2.clientY) / 2;

        const scaleRatio = currentDist / this.activeDrag.startDist;
        sticker.scale = Math.max(0.2, Math.min(4.0, this.activeDrag.startScale * scaleRatio));

        const angleDiff = currentAngle - this.activeDrag.startAngle;
        sticker.rotation = (this.activeDrag.startRotation + angleDiff) % 360;

        const dMidX = midX - this.activeDrag.startMidX;
        const dMidY = midY - this.activeDrag.startMidY;
        sticker.x = this.activeDrag.startX + dMidX;
        sticker.y = this.activeDrag.startY + dMidY;

        this.updateStickerTransform(sticker);
        return;
      }

      if (type === 'drag') {
        const dx = clientX - this.activeDrag.startX;
        const dy = clientY - this.activeDrag.startY;
        sticker.x = this.activeDrag.initialX + dx;
        sticker.y = this.activeDrag.initialY + dy;
        this.updateStickerTransform(sticker);
      } else if (type === 'resize') {
        const dx = clientX - this.activeDrag.startX;
        const dy = clientY - this.activeDrag.startY;
        const ratio = this.activeDrag.initialHeight / this.activeDrag.initialWidth;
        const newWidth = Math.max(25, Math.min(400, this.activeDrag.initialWidth + dx));
        sticker.width = newWidth;
        sticker.height = newWidth * ratio;
        this.updateStickerTransform(sticker);
      } else if (type === 'rotate') {
        const currentAngle = Math.atan2(clientY - this.activeDrag.centerY, clientX - this.activeDrag.centerX) * (180 / Math.PI);
        const angleDiff = currentAngle - this.activeDrag.startPointerAngle;
        sticker.rotation = (this.activeDrag.initialAngle + angleDiff) % 360;
        this.updateStickerTransform(sticker);
      }
    };

    const onEnd = () => {
      this.activeDrag = null;
    };

    // Attach listeners
    document.addEventListener('mousedown', onStart);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup', onEnd);

    document.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('touchend', onEnd);

    // Mousewheel scale support on selected sticker
    document.addEventListener('wheel', (e) => {
      if (!this.selectedStickerId) return;
      const target = e.target.closest('.sticker-item');
      if (target && target.id === this.selectedStickerId) {
        e.preventDefault();
        const s = this.getSticker(this.selectedStickerId);
        if (!s) return;
        const delta = e.deltaY < 0 ? 0.05 : -0.05;
        s.scale = Math.max(0.3, Math.min(3.0, s.scale + delta));
        this.updateStickerTransform(s);
      }
    }, { passive: false });

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
      if (!this.selectedStickerId) return;
      // Do not capture if typing in input/textarea
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) return;

      const s = this.getSticker(this.selectedStickerId);
      if (!s) return;

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        this.removeSticker(s.id);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        s.y -= e.shiftKey ? 10 : 2;
        this.updateStickerTransform(s);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        s.y += e.shiftKey ? 10 : 2;
        this.updateStickerTransform(s);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        s.x -= e.shiftKey ? 10 : 2;
        this.updateStickerTransform(s);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        s.x += e.shiftKey ? 10 : 2;
        this.updateStickerTransform(s);
      } else if (e.key === 'Escape') {
        this.deselectAll();
      }
    });
  }

  /**
   * Helper to load an SVG string or image into an HTMLImageElement for canvas drawing
   */
  async loadStickerAsImage(sticker) {
    if (this.cachedImageElements.has(sticker.id)) {
      return this.cachedImageElements.get(sticker.id);
    }

    return new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      if (sticker.type === 'svg') {
        const svgBlob = new Blob([sticker.data.svg], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        img.onload = () => {
          this.cachedImageElements.set(sticker.id, img);
          resolve(img);
        };
        img.src = url;
      } else if (sticker.type === 'image') {
        img.onload = () => {
          this.cachedImageElements.set(sticker.id, img);
          resolve(img);
        };
        img.src = sticker.data.src;
      } else if (sticker.type === 'stamp') {
        // Render stamp badge onto an offscreen canvas with exact font & padding proportions
        const offCanvas = document.createElement('canvas');
        offCanvas.width = Math.round(sticker.width * 2);
        offCanvas.height = Math.round(sticker.height * 2);
        const ctx = offCanvas.getContext('2d');

        ctx.fillStyle = sticker.data.bg;
        const r = 6 * 2;
        ctx.beginPath();
        ctx.roundRect(0, 0, offCanvas.width, offCanvas.height, r);
        ctx.fill();

        ctx.fillStyle = sticker.data.color;
        ctx.font = '800 24px "Plus Jakarta Sans", -apple-system, sans-serif';
        if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sticker.data.label, offCanvas.width / 2, offCanvas.height / 2, offCanvas.width - 16);

        img.onload = () => {
          this.cachedImageElements.set(sticker.id, img);
          resolve(img);
        };
        img.src = offCanvas.toDataURL();
      } else if (sticker.type === 'emoji') {
        // Render emoji onto offscreen canvas
        const offCanvas = document.createElement('canvas');
        offCanvas.width = sticker.width * 2;
        offCanvas.height = sticker.height * 2;
        const ctx = offCanvas.getContext('2d');

        ctx.font = `${sticker.width * 1.5}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sticker.data.char, offCanvas.width / 2, offCanvas.height / 2 + 4);

        img.onload = () => {
          this.cachedImageElements.set(sticker.id, img);
          resolve(img);
        };
        img.src = offCanvas.toDataURL();
      }
    });
  }

  /**
   * Render all stickers to export canvas at proper scale
   */
  async renderToCanvas(ctx, exportScaleX, exportScaleY) {
    // Sort stickers by zIndex
    const sorted = [...this.stickers].sort((a, b) => a.zIndex - b.zIndex);

    for (const sticker of sorted) {
      try {
        const img = await this.loadStickerAsImage(sticker);
        if (!img) continue;

        ctx.save();
        // Calculate center position in export canvas coordinates
        const renderWidth = sticker.width * sticker.scale * exportScaleX;
        const renderHeight = sticker.height * sticker.scale * exportScaleY;
        const centerX = (sticker.x + sticker.width / 2) * exportScaleX;
        const centerY = (sticker.y + sticker.height / 2) * exportScaleY;

        ctx.translate(centerX, centerY);
        ctx.rotate((sticker.rotation * Math.PI) / 180);
        ctx.drawImage(img, -renderWidth / 2, -renderHeight / 2, renderWidth, renderHeight);
        ctx.restore();
      } catch (err) {
        console.warn('Failed to render sticker to canvas:', err);
      }
    }
  }
}

// Global instance
window.stickerManager = null; // initialized after DOM is ready
