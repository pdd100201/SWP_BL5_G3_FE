# Đối chiếu 30 điểm UI/UX — Ngân hàng chữ Hangul

Nguồn đối chiếu là tài liệu `t_i_li_u_c_t_h_ng_d_n_c_i_thi_n_ui_ux_trang_qu_n_l_ng_ph_p_dami.md` và ảnh màn mẫu do người dùng cung cấp. Tài liệu gốc mô tả màn **Ngữ pháp**, vì vậy các trường chỉ có ở ngữ pháp (mã hệ thống, cấp độ, tài liệu đính kèm) không được đưa vào ngân hàng chữ. Bảng dưới đây chuyển các nguyên tắc có thể dùng chung sang dữ liệu Hangul đang có.

| # | Điểm đối chiếu | Điều chỉnh cho ngân hàng chữ |
| --- | --- | --- |
| 1 | Nhiều lớp điều hướng | Dùng breadcrumb “Danh mục học liệu / Ngân hàng chữ Hangul”. |
| 2 | Điều hướng khó dùng trên màn nhỏ | Sidebar quản trị chuyển thành drawer có nút Menu và lớp nền đóng. |
| 3 | Khu vực tài khoản rời rạc | Giữ nút Tài khoản/Đăng xuất ở topbar, không thêm dữ liệu hồ sơ giả. |
| 4 | Lớp nổi dễ bị che | Dialog và menu hàng dùng z-index riêng; menu thao tác dùng vị trí fixed. |
| 5 | Chưa có thao tác nhiều bản ghi | Checkbox đầu bảng, checkbox từng dòng và thanh thao tác hàng loạt. |
| 6 | Cột chưa sắp xếp được | Các cột chữ, loại, từ minh họa, số nét và trạng thái có sắp xếp tăng/giảm. |
| 7 | Khó kiểm tra từng chữ | Chữ trong mỗi dòng là nút mở editor; nút xem Student vẫn dùng bản ghi thật. |
| 8 | Trạng thái khó thao tác nhanh | Nút Công bố/Duyệt sửa đặt ngay trong dòng; Ngừng công bố nằm trong menu phụ. |
| 9 | Gợi ý nhân bản trong mẫu không phù hợp | Không thêm nút Nhân bản vì Hangul chưa có nghiệp vụ nhân bản được yêu cầu. |
| 10 | Không biết bộ lọc nào đang bật | Hiện filter chip cho từ khóa, trạng thái và loại chữ; mỗi chip xoá độc lập. |
| 11 | Chữ Hàn chưa nổi bật | Dùng `lang="ko"`, font Noto Sans KR/Malgun Gothic và badge phân loại. |
| 12 | Từ minh họa thiếu cấu trúc | Hiện từ Hàn đậm, nghĩa Việt dịu màu và số nét riêng. |
| 13 | Sidebar khó quét | Nhóm Học liệu, Tài nguyên, Hệ thống và làm rõ mục đang chọn. |
| 14 | Nội dung dài phá bố cục | Nghĩa hiển thị theo ô riêng, bảng có cuộn ngang thay vì làm vỡ layout. |
| 15 | Mã hệ thống/monospace trong mẫu | Không thêm mã giả; ngân hàng chữ hiện chỉ dùng các trường Hangul hiện có. |
| 16 | Không có trạng thái rỗng rõ ràng | Hiện thông báo khi không có kết quả sau tìm kiếm/lọc. |
| 17 | Bảng, lưới và editor chưa cùng luồng | Bảng mặc định, lưới 4 cột, pagination 8 chữ/trang và editor dialog dùng chung. |
| 18 | Loading skeleton | Không thêm skeleton cho dữ liệu đồng bộ hiện tại; giữ `aria-busy` khi mutation đang chạy. |
| 19 | Xoá/hoàn tác không có trong nghiệp vụ | Không thêm xoá hoặc undo mới; chỉ dùng Ngừng công bố theo API hiện có. |
| 20 | Tìm kiếm thiếu phím tắt | `/` và `Ctrl/Cmd + K` đưa focus vào ô tìm kiếm; Escape vẫn đóng dialog native. |
| 21 | Tiêu đề màn chưa theo mẫu | Tiêu đề, mô tả quy trình và cụm hành động được đặt trên cùng một hàng responsive. |
| 22 | Nút hành động chưa phân cấp | Xem Student và nguồn dữ liệu là secondary; Thêm chữ là primary. |
| 23 | Không có tổng số bản ghi | Toolbar hiển thị số đang lọc trên tổng số chữ. |
| 24 | Phân loại trộn trong nội dung | Có bộ lọc Nguyên âm cơ bản, Nguyên âm ghép, Phụ âm đơn và Chữ Hangul. |
| 25 | Badge trạng thái khó phân biệt | Xanh công bố, vàng sửa nháp, xám nháp mới; có chấm màu và nhãn chữ. |
| 26 | Bảng dài khó theo dõi | Pagination có trang hiện tại, tổng trang, trước/sau và số kết quả. |
| 27 | Lưới không có thay thế bảng | Chuyển đổi table/grid giữ nguyên bộ lọc, sắp xếp và lựa chọn. |
| 28 | Không có phản hồi lưu trữ | Hiện notice hoặc alert từ luồng lưu/API hiện có; không tạo toast giả. |
| 29 | Thiếu kiểm soát quyền | Nút sửa, chọn và công bố bị vô hiệu khi không editable hoặc đang saving. |
| 30 | Dữ liệu mock lẫn vào UI | Không thêm bản ghi mới; dùng 25 bản ghi catalog hiện tại, phân loại suy từ Jamo. |

## Ranh giới triển khai theo Ponytail

- Không sao chép thanh audit, chấm số đỏ, bảng nhận xét, Toast giả hoặc dữ liệu giả cố định của file tham khảo.
- Không thêm trường ngữ pháp (cấp độ, mã hệ thống, tài liệu) vào API Hangul chỉ để giống ảnh.
- Phân loại chữ được suy từ ký tự Jamo đang lưu; chưa thay đổi schema hay hợp đồng API.
- Bulk action gửi lần lượt qua API hiện có và dùng phiên bản danh mục mới sau từng lần lưu. Nếu một lần lỗi, không hoàn tác các mục đã xử lý.
- Skeleton, nhân bản, xoá/undo và preview riêng từng dòng được ghi nhận nhưng bỏ qua vì chưa có nhu cầu nghiệp vụ hoặc trạng thái tải tương ứng.
