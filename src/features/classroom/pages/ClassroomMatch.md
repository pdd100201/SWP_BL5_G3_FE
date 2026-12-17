# Màn hình ClassroomMatch

> Tài liệu frontend tương ứng với `ClassroomMatch.jsx`. Đây là tài liệu nghiệp vụ và kiểm thử của màn hình hiện tại.

## 1. Thông tin màn hình

| Thuộc tính | Giá trị |
|---|---|
| Tên màn hình | ClassroomMatch |
| File frontend | `src/features/classroom/pages/ClassroomMatch.jsx` |
| Route chính | `/classroom/:id` |
| Đối tượng sử dụng | Học viên, giáo viên |

## 2. Mục đích

Màn hình ghép hoặc tham gia hoạt động lớp học.

## 3. Luồng chính

1. Người dùng truy cập đúng route và màn hình tải dữ liệu cần thiết.
2. Nhận dữ liệu phiên; chọn đáp án hoặc hành động; đồng bộ kết quả; hiển thị kết thúc phiên.
3. Màn hình hiển thị kết quả, trạng thái thành công hoặc thông báo lỗi phù hợp.

## 4. Dữ liệu và tích hợp

- Phiên realtime hoặc dữ liệu lớp, tiến độ và lỗi kết nối.
- Các thao tác ghi dữ liệu phải giữ validation, phân quyền và xử lý lỗi của feature hiện tại.
- Nếu dữ liệu chưa có từ backend, màn hình phải hiển thị trạng thái rỗng hoặc loading thay vì dùng dữ liệu không xác định.

## 5. Trạng thái giao diện

- Đang tải: hiển thị trạng thái chờ và không cho gửi thao tác trùng.
- Thành công: cập nhật dữ liệu trên màn hình và thông báo kết quả.
- Rỗng: giải thích nguyên nhân và đưa ra CTA phù hợp nếu có.
- Lỗi: hiển thị thông báo có thể hiểu được, giữ dữ liệu người dùng đã nhập nếu có thể.
- Không có quyền: không hiển thị thao tác quản trị và điều hướng về khu vực được phép.

## 6. Tiêu chí nghiệm thu

- [ ] Route mở đúng component và đúng vai trò.
- [ ] Dữ liệu chính hiển thị đúng định dạng của feature.
- [ ] Các thao tác chính hoạt động bằng chuột và bàn phím.
- [ ] Có trạng thái loading, rỗng, lỗi và thành công.
- [ ] Validation và phân quyền được giữ ở biên UI và API.
- [ ] Không mất dữ liệu khi thao tác thất bại.
- [ ] Bố cục dùng được trên màn hình nhỏ.

## 7. Accessibility và an toàn dữ liệu

- Dùng phần tử HTML native cho form, nút và liên kết; bổ sung nhãn hoặc ARIA khi cần.
- Thông báo lỗi dùng vùng live phù hợp và không chỉ truyền đạt bằng màu sắc.
- Không đưa token, mật khẩu hoặc dữ liệu nhạy cảm vào localStorage hay URL.
- Thao tác xoá, công bố hoặc thay đổi quyền cần xác nhận và kiểm tra quyền server.

## 8. Phạm vi cần đối chiếu khi thay đổi

- Component: `src/features/classroom/pages/ClassroomMatch.jsx`
- Router: `src/app/router/AppRoutes.jsx`
- Public entry của feature và API/helper liên quan.
- Test của feature và đặc tả nghiệp vụ tương ứng.

