# Đối chiếu 20 điểm UI/UX — Quản lý tài khoản & nhân sự

Màn hình được đối chiếu với ảnh mẫu người dùng cung cấp. Phần triển khai giữ nguyên hợp đồng `GET /api/v1/admin/accounts` và `PUT /api/v1/admin/accounts/{userId}`.

| # | Điểm cải thiện | Trạng thái triển khai |
| --- | --- | --- |
| 1 | Vùng làm việc rộng | Container tài khoản dùng layout rộng 1440px. |
| 2 | Breadcrumb quản trị | Thêm breadcrumb trong màn và ngữ cảnh trên topbar. |
| 3 | Tiêu đề + badge tổng số | Badge lấy từ số item API; có dấu `+` nếu còn trang sau. |
| 4 | Badge trên sidebar | Đồng bộ theo dữ liệu màn hiện tại, không hardcode số lượng. |
| 5 | CTA thêm/xuất dữ liệu | Có nút thêm và xuất CSV; nút thêm thông báo rõ API chưa hỗ trợ tạo trực tiếp. |
| 6 | Live search đa trường | Debounce tìm theo tên/email; lọc vai trò ở client từ dữ liệu đã tải. |
| 7 | Lọc vai trò | Dropdown dùng đúng enum API hiện tại. |
| 8 | Lọc trạng thái | Hoạt động, tạm khóa, chờ kích hoạt. |
| 9 | Reset + table/grid | Có nút đặt lại và lưới 3 cột. |
| 10 | Bảng mật độ cao | Thay danh sách card bằng bảng quản lý. |
| 11 | Avatar initials | Suy từ tên/email, không thêm trường avatar. |
| 12 | Email dài | Truncate và tooltip bằng `title`. |
| 13 | Role badge | Màu riêng cho Admin, Manager và Học viên. |
| 14 | Auto-save | Đổi role/status tự lưu qua endpoint hiện có, có notice. |
| 15 | Hoạt động cuối | Hiển thị “Chưa có dữ liệu” vì API chưa trả trường này. |
| 16 | Cụm thao tác | Xem, sửa, khóa/mở khóa và xóa bị vô hiệu do API chưa có delete. |
| 17 | Bulk actions | Chọn nhiều, gán role hoặc khóa tuần tự qua endpoint hiện có. |
| 18 | Sorting | Sắp xếp tên, role và status trên dữ liệu trang hiện tại. |
| 19 | Bảo vệ Admin | Không cho chọn bulk, hạ quyền hoặc khóa bản ghi Admin. |
| 20 | Pagination footer | Có trang trước/sau và chọn 10/20/50 dòng. |

Không thay đổi backend, schema, API hoặc dữ liệu tài khoản. Vai trò Expert, last-active thật và delete chỉ được bổ sung khi hợp đồng backend hỗ trợ.
