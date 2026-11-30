# Tiệm Chụp Ảnh Photobooth ✦ 인생네컷 Life 4 Cuts Studio

Ứng dụng web chụp ảnh photobooth phong cách Hàn Quốc 4 ô (Life4Cuts / Haru Film) và Y2K hiện đại, tinh gọn, thẩm mỹ cao, xây dựng hoàn toàn bằng HTML5, CSS3 và JavaScript thuần (Zero dependencies, không cần cài đặt Node.js hay bundler).

![Photobooth Web](https://img.shields.io/badge/Phong%20C%C3%A1ch-Korean%204--Cut%20%2F%20Life4Cuts-ff2e7e)
![C%C3%B4ng%20Ngh%E1%BB%87](https://img.shields.io/badge/C%C3%B4ng%20Ngh%E1%BB%87-HTML5%20%2B%20CSS3%20%2B%20JS%20Thu%E1%BA%A7n-8b5cf6)
![MediaPipe](https://img.shields.io/badge/AR%20Face%20Filters-MediaPipe%20FaceMesh%20WASM-10b981)
![GIF Export](https://img.shields.io/badge/Ảnh%20Động%20GIF-Life4Cuts%20Motion-f59e0b)
![Mobile Friendly](https://img.shields.io/badge/Mobile-Thumb%20Zone%20Optimized-3b82f6)

---

## 🌟 Tính Năng Nổi Bật Mới Nhất

### 1. Kho Phụ Kiện AR Đồ Họa Cao Cấp & Mô Hình 3D Three.js
- **Mô Hình Thực Tế Ảo 3D Không Gian Thực (Three.js WebGL + GLTF/GLB)**:
  - Tích hợp Three.js & GLTFLoader chạy mượt mà ngay trên trình duyệt.
  - Theo dõi 6 bậc tự do không gian (6-DoF Pose Tracking: Pitch, Yaw, Roll, X, Y, Z) bám sát chuyển động khuôn mặt.
  - Ánh sáng chiếu rọi kim loại AmbientLight & DirectionalLight chân thực:
    * 🕶️ **Kính Râm 3D (`sunglasses-3d.glb`)**: Gọng kính sâu, tròng kính acrylic phản chiếu ánh sáng 3D.
    * 👑 **Vương Miện Vàng 3D (`golden-crown-3d.glb`)**: Vương miện hoàng gia tròn 3D bao quanh đỉnh đầu với 5 đỉnh nhọn dát vàng PBR.
    * 🤠 **Mũ Cao Bồi 3D (`cowboy-hat-3d.glb`)**: Vành mũ da bò cong tự nhiên, chóp mũ lõm đặc trưng miền Viễn Tây.
    * 🦊 **Mặt Nạ Cáo 3D (`kitsune-mask-3d.glb`)**: Mặt nạ sứ truyền thống Nhật Bản che nửa mặt.
- **Bộ Trang Điểm Ảo OpenMakeup SDK (`js/open-makeup.js`)**:
  - Chạy 100% Client-Side dựa trên 468 mốc MediaPipe FaceMesh:
    * 💄 **Son Môi Ảo (Virtual Lipstick)**: Tự động uốn theo viền môi 3D (sử dụng evenodd rule khoét lỗ miệng), hỗ trợ chất son Bóng (Glossy sheen) hoặc Lì (Matte), nhiều màu thời thượng (Đỏ Ruby, Cam Đào, Hồng Dâu, Nude, San Hô, Mận Rượu).
    * 🌸 **Phấn Má Hồng (Blush)**: Đánh má hồng đào tự nhiên bám gò má hai bên.
    * ✨ **Kem Nền Mịn Da & Tone-up**: Làm mịn da và sáng hồng tự nhiên.
    * 👁️ **Kẻ Viền Mí Mắt (Eyeliner)**: Nhấn mí trên sắc nét.
    * Bảng chọn phong cách nhanh: K-Beauty Hồng Tự Nhiên, Ruby Quyến Rũ, Cam Đào Năng Động.
- **Nhận diện khuôn mặt 468 điểm mốc (MediaPipe FaceMesh WASM / WebGL)**:
  - Tự động co giãn theo kích thước khuôn mặt (`faceWidth`) và xoay mượt mà theo góc nghiêng đầu (`rollAngle`).
  - Làm mịn khử rung (exponential smoothing alpha 0.65) mượt mà 30 FPS.
- **Bộ phụ kiện 2D PNG trong suốt đa dạng**: Kính Pixel 8-bit, Chú cún tinh nghịch đa mỏ neo, Tai mèo, Sừng quỷ, Hào quang thiên thần, Vương miện hoa, Nơ coquette, Bướm dạ quang Banuba, Mũ chuối meme...
- **Khắc trực tiếp lên ảnh chụp & GIF**: Toàn bộ mô hình 3D Three.js, lớp trang điểm OpenMakeup và phụ kiện 2D được nướng (bake) chính xác lên từng ô ảnh chụp trên Canvas và các khung hình GIF.

---

### 2. Quay & Xuất Ảnh Động GIF Trực Tiếp (Live & Strip GIF Engine)
- **Nút "🎬 Chụp ảnh GIF" trực tiếp từ buồng chụp**:
  - Tự động quay 2.5 giây (~14 khung hình) trực tiếp từ camera.
  - Nướng trực tiếp bộ lọc AR (tai thỏ, kính pixel, hoa...) và bộ lọc màu điện ảnh lên từng khung hình.
  - Hiển thị pop-up modal xem trước với 2 nút tiện lợi: *"💾 Tải GIF về máy"* hoặc *"🖼️ Dán vào ô photobooth"*.
- **Tạo GIF dải ảnh tuần tự client-side (Life4Cuts Motion)**:
  - Tích hợp thư viện `gifshot` chạy 100% trên trình duyệt (không gửi dữ liệu ra máy chủ).
  - Tuần tự chuyển đổi giữa các tư thế ảnh chụp kèm bộ lọc màu, viền khung, chữ ghi chú và ngày tháng.
  - Độ phân giải tối ưu 480x640 chuẩn tỷ lệ chân dung 3:4.
  - Thanh tiến trình hiển thị trực quan phần trăm (%) khi tạo GIF.
  - Nút **"🎬 Tải ảnh động GIF"** trên tab Xuất ảnh lưu ngay vào máy.

---

### 3. Giao Diện Tối Ưu Cho Điện Thoại (Mobile-Friendly & Thumb Zone)
- **Tỷ lệ khung ngắm 3:4 chân dung**: Viewfinder trên điện thoại ôm trọn màn hình dọc, loại bỏ hoàn toàn viền đen thừa (letterbox).
- **Thanh điều khiển chụp bám đáy (Sticky Bottom Controls trong Thumb Zone)**:
  - Nút chụp ảnh lớn (52-64px) đặt ngay vị trí ngón tay cái thuận tiện nhất.
  - Nút **"🔄 Đổi Camera"** giúp chuyển đổi nhanh chóng giữa camera trước (selfie) và camera sau trên điện thoại.
  - Thanh chọn AR Filter cuộn ngang mượt mà bằng thao tác vuốt chạm.
- **Bàn trang trí dạng Bottom Sheet**: Ảnh xem trước cố định phía trên, bảng điều chỉnh khung / màu / sticker dạng ngăn kéo trượt phía dưới.
- **Chuẩn kích thước chạm Touch Target tối thiểu 44px**: Đảm bảo mọi nút bấm, thẻ màu và mục chọn dễ bấm chính xác bằng ngón tay.
- **Bảng màu Studio Anti-Slop 60-30-10**: Nền Obsidian `#09090B`, bề mặt card `#121215`, viền tinh tế `rgba(255,255,255,0.08)`, điểm nhấn Rose `#E11D48`.

---

### 4. Bố Cục Dải Ảnh, Bộ Lọc & Sticker Phong Phú
- **4 Kiểu Bố Cục**: Dải 4 ảnh dọc (Life4Cuts kinh điển), Dải 3 ảnh dọc, Lưới 2x2 thời thượng, Khung ảnh đơn Polaroid.
- **10 Bộ Lọc Màu Điện Ảnh**: Gốc, Retro 90s, Trắng đen, Sepia, Peachy, Cyberpunk Y2K, Hạt phim 35mm, Mơ màng Haru Film, K-Beauty, Noir kịch tính; kèm thanh kéo chỉnh Sáng, Tương phản, Tươi màu, Độ ấm, Grain, Soft Bloom.
- **Kho Sticker Kéo Thả Tương Tác**: Xoay 360°, phóng to thu nhỏ bằng 2 ngón tay hoặc cuộn chuột, đổi thứ tự lớp, tải sticker PNG riêng.
- **Xuất ảnh đa năng**: Tải PNG Nét Cao (300+ DPI lên tới 3600px), Tải GIF động, Sao chép vào bộ nhớ tạm, In dải ảnh khổ 2x6 hoặc 4x6 inch.

---

## 📚 Nghiên Cứu & Hướng Dẫn Tích Hợp Các Kho Web AR Hàng Đầu

Nhằm mở rộng tính năng thực tế ảo cho Photobooth trong tương lai, dưới đây là phân tích và hướng dẫn kỹ thuật về các thư viện Web AR mã nguồn mở hàng đầu:

### 1. MindAR (`hiukim/mind-ar-js`)
- **Đặc điểm**: Thư viện AR nguồn mở nhẹ, dựa trên TensorFlow.js và WebAssembly. Hỗ trợ 2 tính năng chính: Face Tracking (theo dõi khuôn mặt) và Image Tracking (nhận diện hình ảnh phẳng).
- **Ưu điểm**:
  - Tích hợp sẵn với Three.js và A-Frame.
  - Dễ dàng gắn các mô hình 3D (mũ, kính, tai thú 3D) vào các điểm mốc mỏ neo (anchors) như trán, mũi, cằm.
  - Hiệu năng tốt trên cả thiết bị di động tầm trung.
- **Cách tích hợp nhanh**:
  ```html
  <script src="https://cdn.jsdelivr.net/npm/mind-ar@1.2.5/dist/mindar-face-three.prod.js"></script>
  ```
  ```javascript
  const mindarThree = new window.MINDAR.FACE.MindARThree({
    container: document.querySelector('#ar-container')
  });
  const { renderer, scene, camera } = mindarThree;
  const anchor = mindarThree.addAnchor(10); // Điểm trán trên đỉnh đầu
  // Nạp mô hình 3D GLTF và gắn vào anchor
  ```

### 2. Jeeliz FaceFilter (`jeeliz/jeelizFaceFilter`)
- **Đặc điểm**: Thư viện nhận diện và theo dõi khuôn mặt viết thuần 100% bằng WebGL (không phụ thuộc TensorFlow hay OpenCV).
- **Ưu điểm**:
  - Dung lượng file mạng siêu nhỏ (~400KB nén), khởi động tức thì.
  - Khả năng xử lý đa khuôn mặt (Multi-face tracking) cực kỳ ổn định.
  - Tự động ước lượng 3D Euler Pose (Góc quay đầu Pitch, Yaw, Roll) với độ ổn định cao mà không bị rung giật.
- **Cách tích hợp**:
  ```javascript
  JEELIZFACEFILTER.init({
    canvasId: 'ar-canvas',
    NNCPath: 'neuralNets/', // Neural network model
    callbackReady: function(errCode, spec) {
      // Khởi tạo camera và Three.js scene
    },
    callbackTrack: function(detectState) {
      if (detectState.detected > 0.6) {
        // Ánh xạ góc quay detectState.rx, detectState.ry, detectState.rz
      }
    }
  });
  ```

### 3. Hướng Dẫn Tích Hợp Mô Hình 3D (GLTF / GLB) với Three.js
Khi muốn nâng cấp từ phụ kiện 2D sang mô hình 3D thực (như kính mắt 3D có khúc xạ ánh sáng, mũ nồi 3D, vương miện 3D):
1. **Khởi tạo Three.js Scene**:
   Tạo `THREE.PerspectiveCamera` có góc nhìn (FOV) khớp với thông số tiêu cự camera điện thoại và kích thước khung hình video.
2. **Nạp mô hình 3D qua `GLTFLoader`**:
   ```javascript
   import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
   const loader = new GLTFLoader();
   loader.load('assets/3d/y2k_sunglasses.glb', (gltf) => {
     const model = gltf.scene;
     scene.add(model);
   });
   ```
3. **Ánh xạ tọa độ từ MediaPipe FaceMesh sang Three.js**:
   - Vị trí `(X, Y, Z)`: Tính từ điểm mốc sống mũi (Landmark 168) hoặc đỉnh trán (Landmark 10).
   - Tỷ lệ `Scale`: Tính từ khoảng cách 2 đuôi mắt `Math.hypot(p33.x - p263.x, p33.y - p263.y)`.
   - Góc xoay `Rotation`: Sử dụng ma trận góc quay tạo từ 3 vector trực giao (vector ngang giữa 2 mắt, vector dọc từ cằm lên trán, và tích có hướng để tạo trục Z chiều sâu).

---

## 🚀 Hướng Dẫn Chạy Ứng Dụng

Ứng dụng không cần cài đặt môi trường phức tạp hay build code.

### Cách 1: Mở trực tiếp trong trình duyệt
Chỉ cần nhấp đúp vào tệp `index.html` hoặc mở bằng bất kỳ trình duyệt nào (Chrome, Edge, Safari, Firefox):
```
file:///C:/Users/dinhq/.gemini/antigravity/scratch/photobooth-web/index.html
```

### Cách 2: Chạy máy chủ cục bộ (Khuyên dùng để cấp quyền camera thuận tiện nhất)
Sử dụng Python:
```bash
cd C:\Users\dinhq\.gemini\antigravity\scratch\photobooth-web
python -m http.server 8000
```
Sau đó truy cập `http://localhost:8000` trên trình duyệt.

Sử dụng Node.js:
```bash
npx serve C:\Users\dinhq\.gemini\antigravity\scratch\photobooth-web
```

---

## 📁 Cấu Trúc Dự Án

```
photobooth-web/
├── index.html           # Giao diện chính tinh gọn, chuẩn ngữ nghĩa tiếng Việt
├── README.md            # Tài liệu hướng dẫn sử dụng, phân tích Web AR & tính năng
├── assets/
│   ├── ar/              # Bộ tài nguyên 2D PNG trong suốt cho các bộ lọc AR
│   └── models/          # Các mô hình 3D AR không gian thực (.glb) chạy với Three.js
├── css/
│   └── style.css        # Bảng màu Studio Anti-Slop 60-30-10 & Responsive Mobile Thumb Zone
└── js/
    ├── app.js           # Điều phối sự kiện ứng dụng, camera flip và xuất ảnh GIF/PNG
    ├── ar-filters.js    # Three.js 3D WebAR Engine 6-DoF & MediaPipe FaceMesh WASM
    ├── audio.js         # Tổng hợp âm thanh bằng Web Audio API (chụp ảnh, đếm ngược)
    ├── camera.js        # Quản lý luồng webcam, đổi camera trước/sau, bộ ảnh mẫu vẽ tay
    ├── filters.js       # 10 bộ lọc màu điện ảnh & thuật toán khắc điểm ảnh canvas
    ├── open-makeup.js   # Bộ trang điểm ảo OpenMakeup SDK (Son môi, Má hồng, Nền, Kẻ mắt)
    ├── renderer.js      # Kết xuất dải ảnh độ nét cao (PNG) & mã hóa ảnh động GIF (gifshot)
    └── stickers.js      # Kho sticker vector, emoji & công cụ kéo thả, xoay, phóng to
```
