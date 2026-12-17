# Màn hình LearningPage

> Tài liệu frontend tương ứng với `LearningPage.jsx`. Đây là tài liệu nghiệp vụ và kiểm thử của màn hình hiện tại.

## 1. Thông tin màn hình

| Thuộc tính | Giá trị |
|---|---|
| Tên màn hình | LearningPage |
| File frontend | `src/app/router/LearningPage.jsx` |
| Route chính | `/learn/:module` và `/learn/:module/practice` |
| Đối tượng sử dụng | Học viên |

## 2. Mục đích

Trang học chung cho các module có bài học mẫu, giúp học viên xem nội dung, thực hành và lưu tiến độ.

## 3. Luồng chính

1. Nhận module và bài học từ router.
2. Hiển thị nội dung học, cho phép người dùng thực hành.
3. Lưu tiến độ và đánh dấu hoàn thành qua callback của router.

## 4. Dữ liệu và tích hợp

- Nhận `module`, `lesson`, `sampleId`, `saved` và `onSave` từ router.
- Dữ liệu phải có trạng thái loading, rỗng và lỗi phù hợp.

## 5. Tiêu chí nghiệm thu

- [ ] Route mở đúng module và đúng chế độ bài học.
- [ ] Tiến độ được giữ sau khi chuyển bước hoặc tải lại.
- [ ] Bài đã hoàn thành không bị ghi đè bởi kết quả cũ.
- [ ] Có thông báo rõ ràng khi module không tồn tại.
- [ ] Các thao tác chính dùng được bằng bàn phím và trên mobile.

## 6. Phạm vi cần đối chiếu khi thay đổi

- Component: `src/app/router/LearningPage.jsx`
- Router: `src/app/router/AppRoutes.jsx`
- Module definitions: `src/shared/lib/learningModules.js`

