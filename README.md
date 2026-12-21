# Văn phòng đáng sợ (tofficegame)

Game mô phỏng 3D về năm ngày đầu đi làm: quản lý thời gian, hoàn thành nhiệm vụ, tương tác với đồng nghiệp và cân bằng năng lượng, stress, uy tín. Các lựa chọn ảnh hưởng đến quan hệ và kết thúc.

## Cấu trúc

```text
tofficegame/
├── index.html       # HTML, canvas, HUD và liên kết tài nguyên
├── css/
│   └── style.css   # Toàn bộ 4 khối CSS gốc, theo thứ tự ban đầu
├── js/
│   └── main.js    # Logic game và Three.js (chưa chia module)
└── README.md
```

## Yêu cầu

- Trình duyệt có WebGL và Web Audio API (ví dụ Chrome, Edge hoặc Firefox).
- Kết nối Internet để tải Three.js r128 từ cdnjs và font Be Vietnam Pro từ Google Fonts.
- Python 3 nếu dùng cách chạy local bên dưới, hoặc VS Code với Live Server.

## Chạy trên máy tính

```powershell
git clone https://github.com/mthanhcode/tofficegame.git
cd tofficegame
git switch refactor/separate-source
py -m http.server 8000
```

Nếu đã clone repo: chạy `git fetch origin` rồi `git switch refactor/separate-source` (đảm bảo không có thay đổi local xung đột).

Mở http://localhost:8000/ trong trình duyệt. Nếu không có lệnh `py`, dùng `python -m http.server 8000` hoặc `python3 -m http.server 8000`. Có thể dùng Live Server mở `index.html` thay thế.

Nhấn Ctrl+C trong terminal để dừng server. Không cần npm install, không cần bước biên dịch; đây là static web game. Khi branch được merge sau review, có thể chạy trực tiếp từ main.

## Điều khiển

- Máy tính: WASD hoặc phím mũi tên để di chuyển; E để tương tác; phím số để chọn hội thoại; Esc để tạm dừng.
- Điện thoại: joystick và nút tương tác.
- Hoàn thành nhiệm vụ mỗi ngày, quản lý các chỉ số và lựa chọn cách xử lý tình huống.

## Phạm vi refactor

- Chuyển mã HTML gốc thành `index.html`, gom 4 khối CSS vào `css/style.css` và chuyển nguyên khối JavaScript vào `js/main.js`.
- Giữ nguyên nội dung JS, thứ tự CSS, ID DOM, thuộc tính style nội tuyến, Three.js r128 và thứ tự nạp script.
- Không thêm gameplay, không nâng cấp thư viện và không đưa ra tuyên bố cải thiện hiệu năng.
- Tích hợp `window.claude.hot` được giữ nguyên; cơ chế lưu đó không phải lưu tiến độ độc lập trên trình duyệt thông thường.

## Checklist kiểm thử thủ công trước khi merge

- [ ] Mở trang, thấy menu mà không có lỗi đỏ trong DevTools Console.
- [ ] Nhấn bắt đầu, vào ngày thứ Hai, kiểm tra canvas và HUD.
- [ ] Đi bằng WASD, va chạm vật thể và tương tác bằng E.
- [ ] Làm nhiệm vụ ở bàn, in tài liệu, thử mở hội thoại và chọn đáp án.
- [ ] Kiểm tra thay đổi chỉ số, quan hệ, đồng hồ, dấu nhiệm vụ.
- [ ] Kiểm tra pause/resume, nút âm thanh và chuyển ngày/kết thúc.
- [ ] Kiểm tra màn hình nhỏ, joystick và thao tác cảm ứng.
- [ ] Kiểm tra tất cả tài nguyên tải được trong DevTools Network.

Các kiểm tra tĩnh không thay thế việc chơi thử trong trình duyệt. Bản refactor không chuyển sang ES modules hoặc sửa các lỗi vốn có.
