# Design system cho website luyện tiếng Hàn

Dành cho người Việt mới học. Một màn luyện nên giúp người học thấy ngay ký tự, thao tác kế tiếp và phản hồi sau khi làm. Dùng cùng bộ màu, kiểu chữ và thành phần giao diện cho toàn dự án.

## Nguồn tham chiếu

- **Oura** cho hướng thị giác. Áp dụng nền giấy ấm, thẻ viền nhẹ và khoảng trắng thoáng cho trang học, ô luyện Hangul và nhật ký. [GetDesign.md Oura](https://getdesign.md/oura/design-md) · [Tệp tham chiếu cục bộ](../design/references/oura.DESIGN.md).
- **Notion** cho cách trình bày thông tin. Áp dụng phân cấp chữ rõ, điều hướng gọn và danh sách dễ quét cho thư viện, ngữ pháp, kết quả và màn quản lý. [GetDesign.md Notion](https://getdesign.md/notion/design-md) · [Tệp tham chiếu cục bộ](../design/references/notion.DESIGN.md).

Dùng các giá trị và mẫu dưới đây khi triển khai. Xây dựng bố cục, tên, biểu tượng và minh họa riêng cho sản phẩm.

## Màu và chữ

| Vai trò | Giá trị đề xuất |
|---|---|
| Nền trang | `#FAF6ED` |
| Nền thẻ và ô viết | `#FFFFFF` |
| Chữ chính | `#24251F` |
| Chữ phụ | `#5F6257` |
| Viền phân cách | `#DED8CA` |
| Viền trường nhập | `#77796E` |
| Hành động chính và viền focus | `#315D49`, chữ trắng trên nút |
| Đúng | Chữ `#235A40` trên nền `#E9F3EC` |
| Sai | Chữ `#8E342C` trên nền `#FAECE9` |
| Cần ôn | Chữ `#6C4A13` trên nền `#FFF1CE` |

- Dùng Be Vietnam Pro hoặc system sans cho giao diện tiếng Việt. Dùng Noto Sans KR cho Hangul và gắn `lang="ko"` cho chữ, từ và câu tiếng Hàn.
- Cỡ thân bài 16 px, tiêu đề màn hình 24–32 px, chữ Hangul chính trong ô luyện 64–112 px tùy màn hình.
- Khoảng cách dùng thang 4, 8, 12, 16, 24, 32 px. Bo góc thẻ 16 px, nút và trường nhập 10 px.
- Dùng nhãn và biểu tượng cùng màu cho trạng thái đúng, sai và cần ôn. Hiện focus khi điều hướng bằng bàn phím. Mục tiêu chạm tối thiểu 44 × 44 px cho nút luyện và nghe.

## Mẫu theo màn hình

| Màn hình | Bố cục và hành động |
|---|---|
| Trang học | Một nút chính **Học bài đầu tiên** hoặc **Học tiếp**. Đặt số mục cần ôn và đường dẫn thư viện bên dưới |
| Luyện viết | Chữ mẫu và nút nghe ở trên, ô vuông luyện viết ở giữa, tiến độ nét và phản hồi cạnh ô. Đặt **Xem mẫu**, **Viết lại**, **Bỏ qua** gần ô. Chỉ giữ thao tác vẽ trong phạm vi ô để người học vẫn cuộn trang bên ngoài |
| Thư viện | Ô tìm kiếm nhận Hangul và tiếng Việt. Các nhóm ký tự, âm tiết và từ vựng dùng chung mẫu danh sách. Thẻ từ ưu tiên mặt chữ, nghĩa và nút nghe |
| Bài luyện | Một câu mỗi màn, đáp án đủ rộng để chạm, tiến độ hiển thị bằng số câu. Phản hồi đặt gần đáp án và giữ vị trí nút tiếp ổn định |
| Ôn tập và nhật ký | Hiện số mục đến hạn, nút **Ôn ngay**, rồi đến mục yếu và lịch sử. Dùng danh sách có nhãn rõ trạng thái |
| Tài khoản và quản trị | Nhãn trường luôn hiện, lỗi cạnh trường tương ứng. Dùng bảng và bộ lọc cho danh sách quản trị. Trên màn nhỏ ưu tiên các cột thiết yếu |

Điện thoại dùng một cột và đưa tác vụ đang làm lên đầu. Máy tính có thể đặt hướng dẫn cạnh ô viết. Kiểm tra giao diện với chữ Hangul dài, nghĩa tiếng Việt có dấu, trạng thái trống, lỗi audio và điều hướng bằng bàn phím.
