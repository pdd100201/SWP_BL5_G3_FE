# Đối chiếu UI/UX 30 điểm — Các màn quản trị nội dung mở rộng

Đối chiếu sáu tài liệu audit người dùng cung cấp: Bảng âm, Bài phát âm, Bài đọc hiểu, Thư viện, Sách và Blog. Ảnh mẫu mô tả cùng một pattern CMS; triển khai dùng chung tại `extended-content-management`, không nhân bản màn hình hay thêm bản ghi giả.

| # | Khác biệt đã rà soát | Cách xử lý chung |
| --- | --- | --- |
| 1 | Sidebar có thể active kép | Giữ route con cụ thể active, route cha không sáng đồng thời. |
| 2 | Sidebar dài, thiếu mục cuối | Dùng nhóm Học liệu/Tài nguyên/Hệ thống và drawer responsive. |
| 3 | Topbar thiếu ngữ cảnh | Mỗi màn có breadcrumb “Nội dung mở rộng / …”. |
| 4 | Vùng nội dung hẹp | Mở rộng container catalog lên 1440px. |
| 5 | Tiêu đề chưa có số lượng | Badge dùng `catalog.total` từ API. |
| 6 | CTA sai ngữ cảnh | Đổi thành “Thêm âm tiết/bài đọc/tài liệu…” theo feature. |
| 7 | Thiếu nút xuất dữ liệu | Xuất CSV từ các bản ghi đang hiển thị, không tạo dữ liệu mới. |
| 8 | Mô tả chung chung | Subtitle riêng cho từng loại catalog. |
| 9 | Card chiếm nhiều chiều cao | Bảng mật độ cao là chế độ mặc định. |
| 10 | Không có lưới thay thế | Thêm lưới gọn 3 cột dùng cùng bản ghi. |
| 11 | Search cần nút submit | Live search có debounce 240ms qua API hiện có. |
| 12 | Search không nêu phạm vi | Placeholder theo từng loại nội dung. |
| 13 | Thiếu bộ lọc trạng thái | Dropdown trạng thái giữ nguyên enum API. |
| 14 | Thiếu bộ lọc chuyên môn | Bộ lọc nhóm âm/chuyên đề/cấp độ/danh mục từ field đang có. |
| 15 | Không thấy filter đang bật | Filter chip có thể xoá từng điều kiện. |
| 16 | Bộ chọn số dòng ở toolbar | Đưa `10/20/50 / trang` xuống footer. |
| 17 | Phân trang trôi khỏi bảng | Footer gắn ngay sau bảng/lưới. |
| 18 | Không có sắp xếp | Header cột hỗ trợ tăng/giảm trên dữ liệu trang hiện tại. |
| 19 | Không có trạng thái rỗng | Hiện thông báo khi search/filter không có kết quả. |
| 20 | Tiêu đề song ngữ khó đọc | Tách dòng Hàn với `lang="ko"`/Noto Sans KR khi field có sẵn. |
| 21 | Ký tự Hangul không nổi bật | Dùng class `kr-text` cho Bảng âm. |
| 22 | Mã hệ thống khó quét | Hiển thị `record.id` bằng monospace. |
| 23 | Mô tả dài phá hàng | Clamp mô tả tối đa hai dòng. |
| 24 | Audio không nằm cạnh âm tiết | Hiển thị audio control khi `audioUrl` có trong API. |
| 25 | Chỉ hiện nút sửa chữ | Gom Xem trước/Sửa/menu phụ bằng icon có aria-label. |
| 26 | Không có xem trước | Mở dialog chỉ đọc từ bản ghi hiện tại. |
| 27 | Ngừng công bố lộ ra quá nhiều | Đưa thao tác vào menu phụ và giữ confirm hiện có. |
| 28 | Thiếu khả năng truy cập | Giữ label ẩn, `aria-busy`, `aria-current`, focus-visible và phím tắt `/`, `Ctrl/Cmd+K`. |
| 29 | Editor làm mất ngữ cảnh | Editor và lỗi/notice vẫn nằm trong cùng màn, không đổi API. |
| 30 | Mockup yêu cầu field chưa tồn tại | Không thêm cover, lượt đọc, tác giả giả, ISBN, SEO hay audio giả; dùng đúng JSON hiện tại. |

## Phạm vi và giới hạn

- Không thay đổi endpoint, request/response, schema hoặc quyền. Không thêm migration.
- Các filter/sort bổ sung chỉ dùng field đã trả về; sorting thực hiện trên trang hiện tại vì API chưa có tham số sort.
- Các nút Xem trước chỉ hiển thị dữ liệu hiện có; không dựng reader/PDF/audio mới khi catalog chưa có URL tương ứng.
