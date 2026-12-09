# Base frontend Dami

Chạy `npm install` và `npm run dev` từ thư mục frontend. Vite sẽ in địa chỉ truy cập. Chạy `npm run lint`, `npm test` và `npm run build` trước khi tích hợp.

- `src/routes/AppRoutes.jsx` nối các trang bằng URL hash để có thể tải lại trực tiếp trên hosting tĩnh.
- `src/shared/components` chứa layout và thành phần giao diện. `src/index.css` giữ màu và bố cục chung.
- `src/features/learning` chứa thư viện mẫu, luyện viết, đọc hiểu, đề TOPIK và luyện nhắc lại phụ đề.
- `src/features/workspace` chứa màn danh sách và chi tiết biên soạn/kiểm duyệt mẫu theo mô-đun.
- `docs/reference` giữ file HTML mockup và hướng dẫn thiết kế.

Dùng bộ chọn vai trò trong dev để thử Expert, Manager và Admin. Ví dụ, chọn Expert, mở **Quản lý nội dung**, nhập nội dung và gửi duyệt. Sau đó chuyển Manager để trả lại kèm lý do hoặc duyệt bản đã gửi. Bản production không cấp các vai trò demo.

Các bài và bản nháp mẫu được lưu bằng sessionStorage. Phụ đề shadowing dùng giọng đọc tiếng Hàn của thiết bị nếu có. Màn Tài khoản dùng GET /api/health qua Vite proxy cổng 8080. Đăng nhập, phân quyền thật, phát video và dữ liệu máy chủ là các điểm tích hợp tiếp theo.
