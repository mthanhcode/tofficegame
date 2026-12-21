# Backlog

Những vấn đề đã xác định nhưng **không chặn phát hành Alpha**. Ghi lại ở đây thay vì sửa ngay, theo nguyên tắc Feature Freeze của v0.1.0-alpha.

Mức ưu tiên: P0 chặn phát hành, P1 phải sửa trước Alpha, P2 nên sửa, P3 sửa khi tiện.

## P2

| Vấn đề | Mô tả | Ghi chú |
|---|---|---|
| Số chuỗi hậu quả dao động | Regression 5 ngày cho 13 hoặc 14 chuỗi giữa các lần chạy trên cùng một mã nguồn, do một số nhánh sự kiện dùng `Math.random()`. | Phải xử lý **trước khi** đưa browser test vào CI, nếu không test sẽ chập chờn. Cách làm: chốt seed ngẫu nhiên trong helper, hoặc khẳng định theo khoảng thay vì con số chính xác. |
| Test chôn cứng số ngày | `tests/checkpoints.test.cjs` dùng `DAYS: Array(5).fill({})`. Khi game thêm ngày thứ 6, bài test "invalid day" sẽ fail sai chỗ. | Lấy số ngày từ chính mã nguồn. |
| Đếm thẻ script quá chặt | `tests/startup.test.cjs` yêu cầu `index.html` có đúng một thẻ `<script>` nội tuyến. Thêm bất kỳ đoạn nội tuyến nào nữa là cả bộ test đổ. | Nhận diện theo nội dung thay vì đếm. |
| Browser regression chưa vào repo | Bộ Playwright hiện chạy ngoài repo, người khác không tái lập được. | Kế hoạch chi tiết đã có trong báo cáo review PR #3. Cần quyết định có thêm `package.json` chỉ với `devDependencies` hay không. |

## P3

| Vấn đề | Mô tả | Ghi chú |
|---|---|---|
| `st` không có cận trên | `validateSave` chặn số âm nhưng không chặn số cực lớn. Bản lưu bị sửa tay có thể hiện "1000000000000 ly cà phê" ở màn hình kết thúc. | Thuần thẩm mỹ, không crash, không ảnh hưởng gameplay. |
| Reload ở tổng kết thứ Sáu | Tải lại trang tại màn hình tổng kết ngày cuối sẽ phải chơi lại thứ Sáu thay vì xem ngay phần kết. Không mất dữ liệu, không ngõ cụt. | Sửa được bằng một cờ trạng thái, nhưng thêm trạng thái vào đúng chỗ vừa ổn định là không đáng lúc này. |
| Font phụ thuộc Google Fonts | Mất mạng thì game chạy đủ nhưng lùi về font hệ thống. | Tự host `.woff2` nếu muốn hoàn toàn offline. |

## Quyết định thiết kế, không phải lỗi

Ghi lại để lần sau không ai báo nhầm thành lỗi.

- **`window.claude.hot` ưu tiên cao hơn `localStorage`.** Khi chạy trong claude.ai và bản dựng được cập nhật giữa phiên, game vào thẳng ngày đang chơi thay vì hiện màn hình tiêu đề. Cắt ngang người đang chơi để hỏi han sẽ tệ hơn. Hệ quả: người chơi tới thứ Sáu ở trình duyệt thường, rồi mở trong claude.ai nơi `hot` giữ ngày 2, sẽ thấy ngày 2. Chỉ xảy ra trong claude.ai, không ảnh hưởng bản phát hành.
- **Chỉ lưu theo ngày, không lưu giữa ngày.** Lý do đầy đủ nằm trong `README.md`, mục Lưu tiến độ.
- **Không có phương án dự phòng về CDN.** Thiếu `js/vendor/three.min.js` nghĩa là bản triển khai đã hỏng; lặng lẽ tải từ nơi khác sẽ giấu mất lỗi đó.

## Cần chủ dự án quyết, không phải việc kỹ thuật

- Chọn LICENSE. Chưa có thì về pháp lý không ai được fork hay đóng góp.
- Bật GitHub Pages.
- Chơi thử trên điện thoại thật. Đây là khoảng trống kiểm thử duy nhất mà không công cụ tự động nào bịt được.
