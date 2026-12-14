# Ngân hàng chữ Hangul cho Admin và Manager

Màn `/admin/catalog/hangul` và `/manage/catalog/hangul` sử dụng dữ liệu danh mục hiện có. Đối chiếu giao diện: `docs/hangul-admin-ui-audit.md`. Không thay đổi API hoặc lược đồ dữ liệu.

- FR-01. Khi mở ngân hàng chữ, giao diện SHALL hiện breadcrumb, tổng số chữ, bảng 8 chữ mỗi trang với chữ, phân loại suy từ Jamo, từ ví dụ, nghĩa, số nét và trạng thái.
- FR-02. Khi nhập từ khóa hoặc chọn trạng thái/loại chữ, giao diện SHALL lọc các bản ghi theo nội dung nháp đang chỉnh sửa nếu có, đưa về trang đầu và cập nhật số kết quả. Khi chọn dạng lưới, giao diện SHALL giữ bộ lọc và trang hiện hành.
- FR-03. Khi chọn chữ hoặc Thêm chữ, giao diện SHALL mở biểu mẫu chỉnh sửa trong dialog, giữ danh sách bên dưới. Hủy SHALL đóng dialog mà không ghi dữ liệu; lưu SHALL dùng kiểm tra đầu vào và luồng lưu nháp hiện có.
- FR-04. Khi Admin hoặc Manager chọn một hoặc nhiều chữ, giao diện SHALL cho công bố những chữ có nháp và ngừng công bố những chữ đang công bố. Chọn tất cả SHALL chỉ chọn trang đang xem. Các thao tác hàng loạt SHALL gửi tuần tự với phiên bản danh mục mới sau mỗi phản hồi; lỗi SHALL cho biết số mục đã xử lý.
- FR-05. Khi khung nhìn hẹp hơn bảng, giao diện SHALL cho cuộn bảng theo chiều ngang; bộ lọc và lưới SHALL xuống hàng để không mất nội dung.

## Nghiệm thu

- AC-01 (FR-01). Mở dữ liệu mẫu bằng vai trò Admin, kiểm tra cột bảng, trạng thái và số lượng/phân trang dựa trên bản ghi thực tế.
- AC-02 (FR-02). Tìm theo nghĩa tiếng Việt và lọc phụ âm, kiểm tra kết quả, tổng số và chuyển sang lưới.
- AC-03 (FR-03). Mở sửa từ ô chữ, kiểm tra giá trị có sẵn; Hủy rồi mở lại không làm đổi dữ liệu.
- AC-04 (FR-04). Chọn tất cả trang đầu, kiểm tra thanh thao tác và số chữ đã chọn; chuyển trang vẫn giữ danh sách đã chọn. Kiểm tra công bố/ngừng công bố với môi trường mẫu hoặc API kiểm thử.
- AC-05 (FR-05). Ở kích thước hẹp, xác nhận truy cập được mọi cột và điều khiển.

Ngoài phạm vi: xóa chữ, nhân bản chữ, thay đổi loại chữ trong API, sao chép thanh chú thích audit và dữ liệu giả trong HTML tham khảo.
