# Văn phòng đáng sợ (tofficegame)

Game mô phỏng 3D về năm ngày đầu đi làm: quản lý thời gian, hoàn thành nhiệm vụ, tương tác với đồng nghiệp và cân bằng năng lượng, stress, uy tín. Các lựa chọn ảnh hưởng đến quan hệ và kết thúc.

## Cấu trúc

```text
tofficegame/
├── index.html       # HTML, canvas, HUD và liên kết tài nguyên
├── css/
│   └── style.css   # Toàn bộ 4 khối CSS gốc, theo thứ tự ban đầu
├── js/
│   ├── vendor/
│   │   └── three.min.js   # Three.js r128, bản MIT, để sẵn trong repo
│   └── main.js    # Logic game và Three.js (chưa chia module)
└── README.md
```

## Yêu cầu

- Trình duyệt có WebGL và Web Audio API (ví dụ Chrome, Edge hoặc Firefox).
- Không cần Internet để chơi. Three.js r128 đã nằm sẵn trong `js/vendor/`.
- Có Internet thì font Be Vietnam Pro đẹp hơn; không có thì tự lùi về font hệ thống.
- Python 3 nếu dùng cách chạy local bên dưới, hoặc VS Code với Live Server.

## Chạy trên máy tính

```powershell
git clone https://github.com/mthanhcode/tofficegame.git
cd tofficegame
py -m http.server 8000
```

Nếu đã clone từ trước: chạy `git pull` để lấy bản mới nhất.

Mở http://localhost:8000/ trong trình duyệt. Nếu không có lệnh `py`, dùng `python -m http.server 8000` hoặc `python3 -m http.server 8000`. Có thể dùng Live Server mở `index.html` thay thế.

Nhấn Ctrl+C trong terminal để dừng server. Không cần npm install, không cần bước biên dịch; đây là static web game.

## Lưu tiến độ

Game lưu vào `localStorage` của trình duyệt, khoá `tofficegame.save.v1`.

- **Checkpoint theo ngày.** Tiến độ được ghi khi một ngày kết thúc, không ghi giữa ngày.
- Mở lại game sẽ thấy nút **Chơi tiếp từ [ngày]**, bên cạnh nút chơi lại từ đầu.
- Chơi hết tuần thì bản lưu tự xoá, lần sau vào là ván mới.
- Dữ liệu lưu hỏng hoặc sai phiên bản sẽ bị bỏ qua, game khởi động như ván mới thay vì lỗi.
- Trình duyệt thực sự chặn `localStorage` thì game vẫn chơi được bình thường, chỉ hiện một dòng báo là sẽ không lưu được.

Vì sao không lưu giữa ngày: trạng thái giữa ngày gồm vị trí người chơi, đường đi của 14 NPC, hàng đợi sự kiện và hội thoại đang mở, serialize rất dễ sai. Lưu theo ngày hạn chế việc thử lại từng lựa chọn, nhưng vẫn có thể chơi lại từ đầu ngày.

## Điều khiển

- Máy tính: WASD hoặc phím mũi tên để di chuyển; E để tương tác; phím số để chọn hội thoại; Esc để tạm dừng.
- Điện thoại: joystick và nút tương tác.
- Hoàn thành nhiệm vụ mỗi ngày, quản lý các chỉ số và lựa chọn cách xử lý tình huống.

## Phạm vi refactor

- Chuyển mã HTML gốc thành `index.html`, gom 4 khối CSS vào `css/style.css` và chuyển nguyên khối JavaScript vào `js/main.js`.
- Giữ nguyên nội dung JS, thứ tự CSS, ID DOM, thuộc tính style nội tuyến, Three.js r128 và thứ tự nạp script.
- Không thêm gameplay, không nâng cấp thư viện và không đưa ra tuyên bố cải thiện hiệu năng.
- Tích hợp `window.claude.hot` được giữ nguyên song song với localStorage; hành vi trong Claude cần được kiểm thử riêng.

## Checklist kiểm thử thủ công trước khi merge

- [ ] Mở trang, thấy menu mà không có lỗi đỏ trong DevTools Console.
- [ ] Nhấn bắt đầu, vào ngày thứ Hai, kiểm tra canvas và HUD.
- [ ] Đi bằng WASD, va chạm vật thể và tương tác bằng E.
- [ ] Làm nhiệm vụ ở bàn, in tài liệu, thử mở hội thoại và chọn đáp án.
- [ ] Kiểm tra thay đổi chỉ số, quan hệ, đồng hồ, dấu nhiệm vụ.
- [ ] Kiểm tra pause/resume, nút âm thanh và chuyển ngày/kết thúc.
- [ ] Kiểm tra màn hình nhỏ, joystick và thao tác cảm ứng.
- [ ] Kiểm tra tất cả tài nguyên tải được trong DevTools Network.
- [ ] Ngắt mạng hoàn toàn rồi mở lại: game vẫn chạy đủ.
- [ ] Đổi tên `js/vendor/three.min.js`: hiện màn hình báo lỗi kèm nút Thử lại, không đứng im ở chữ "Đang tải".
- [ ] Chơi hết một ngày, tải lại trang: có nút Chơi tiếp và vào đúng ngày, đúng chỉ số, đúng quan hệ.
- [ ] Chặn quyền ghi localStorage: game chạy được và báo không lưu được. Chế độ ẩn danh có thể vẫn lưu trong phiên.

Các kiểm tra tĩnh không thay thế việc chơi thử trong trình duyệt. Bản refactor không chuyển sang ES modules hoặc sửa các lỗi vốn có.

## Kiểm thử tự động (Phase 3)

Với Node.js 22 trở lên, chạy tại thư mục dự án:

```sh
node --check js/main.js
node --test tests/*.test.cjs
```

Bộ kiểm thử kiểm tra các hàm checkpoint và lớp khởi động bằng môi trường giả lập, không cần npm. Không thay thế việc chơi thử WebGL, cảm ứng, âm thanh hoặc regression đủ 5 ngày. Xem [roadmap và tiêu chí nghiệm thu](docs/ROADMAP.md) và [những việc còn treo](docs/BACKLOG.md).

## Giấy phép

Copyright (C) 2026 mthanhcode

Mã nguồn phát hành theo **GNU Affero General Public License v3.0 trở lên** (AGPL-3.0-or-later), xem [LICENSE](LICENSE).

Tóm tắt những gì điều đó có nghĩa:

- Bạn được tự do dùng, đọc, sửa và phát hành lại dự án này.
- Nếu bạn sửa rồi phát hành, bản sửa đó cũng phải theo AGPL.
- **Quan trọng với game chạy trên web:** nếu bạn đăng một bản đã sửa lên mạng cho người khác chơi, bạn bắt buộc phải công khai mã nguồn bản sửa đó cho người chơi. Đây là điều khoản 13 của AGPL, và là lý do chọn giấy phép này thay vì GPL thường.
- Không có bảo hành dưới bất kỳ hình thức nào.

Dự án kèm theo [Three.js](https://threejs.org) r128 tại `js/vendor/three.min.js`, phát hành theo giấy phép MIT, bản quyền thuộc các tác giả Three.js. Thông báo giấy phép nằm sẵn trong chính tệp đó. MIT tương thích với AGPL nên việc kèm theo là hợp lệ.
