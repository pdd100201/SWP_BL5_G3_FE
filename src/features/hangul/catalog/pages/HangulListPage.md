# Màn hình Bảng chữ cái Hangul

> Tài liệu mẫu mô tả màn hình frontend tương ứng với `HangulListPage.jsx`. Sau khi duyệt mẫu này, các màn hình khác sẽ được tạo tài liệu theo cùng cấu trúc.

## 1. Thông tin màn hình

| Thuộc tính | Giá trị |
|---|---|
| Tên màn hình | Bảng chữ cái Hangul |
| File frontend | `src/features/hangul/catalog/pages/HangulListPage.jsx` |
| Route | `/hangul` |
| Đối tượng sử dụng | Học viên |
| Mục đích | Học, nghe phát âm, xem hướng dẫn nét và chuyển sang luyện viết từng chữ Hangul |
| Dữ liệu mẫu | `src/features/hangul/writing/practiceLetters.js` |
| API production | `GET /api/v1/hangul` |

## 2. Phạm vi nghiệp vụ

Màn hình cung cấp bảng chữ cái Hangul gồm 40 ký tự, được chia thành bốn nhóm:

| Nhóm | Số lượng | Ký tự |
|---|---:|---|
| Nguyên âm cơ bản | 10 | `ㅏ ㅑ ㅓ ㅕ ㅗ ㅛ ㅜ ㅠ ㅡ ㅣ` |
| Nguyên âm ghép | 11 | `ㅐ ㅒ ㅔ ㅖ ㅘ ㅙ ㅚ ㅝ ㅞ ㅟ ㅢ` |
| Phụ âm cơ bản | 14 | `ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ` |
| Phụ âm kép | 5 | `ㄲ ㄸ ㅃ ㅆ ㅉ` |

## 3. Cấu trúc giao diện

### 3.1. Khu vực đầu trang

- Liên kết quay về trang chủ.
- Tiêu đề `Bảng chữ cái Hangul`.
- Badge hiển thị tổng số chữ và số chữ đã học.
- Mô tả ngắn về việc học theo nhóm, nghe phát âm và luyện nét.
- Nút `Luyện nhanh Game Box`, chuyển tới `/game-box`.

### 3.2. Tab nhóm chữ

- Hiển thị bốn tab nhóm chữ.
- Mỗi tab hiển thị tên nhóm và số lượng ký tự.
- Tab đang chọn có trạng thái nổi bật.
- Khi đổi tab, danh sách ký tự và ký tự đang chọn được cập nhật theo nhóm mới.

### 3.3. Lưới ký tự

- Mỗi ký tự là một nút có thể chọn.
- Hiển thị ký tự Hangul và âm đọc.
- Ký tự đang chọn có trạng thái active.
- Ký tự đã học có chấm đánh dấu.
- Desktop hiển thị tối đa 5 cột; mobile chuyển về 3 cột.

### 3.4. Thanh ghép âm nhanh

- Hiển thị âm đang chọn.
- Tạo nhanh các tổ hợp với `ㄱ`, `ㄴ`, `ㄷ`, `ㅁ`.
- Nhấn vào tổ hợp sẽ phát âm bằng giọng Hàn Quốc của trình duyệt.

### 3.5. Panel chi tiết

- Hiển thị ký tự và trạng thái đã học.
- Hiển thị mô phỏng các nét viết bằng SVG.
- Hiển thị số nét và hướng dẫn viết.
- Hiển thị âm đọc, từ ví dụ và nghĩa tiếng Việt.
- Có hai nút phát âm chuẩn `1.0x` và phát âm chậm `0.7x`.
- Có nút đánh dấu đã học.
- Có nút chuyển sang màn luyện viết `/hangul/{character}/writing`.
- Có nút chuyển sang chữ tiếp theo trong nhóm hiện tại.

## 4. Quy tắc dữ liệu

Mỗi ký tự học được ánh xạ từ `practiceLetters` với các trường:

```js
{
  text: 'ㅏ',
  sound: '아',
  word: '아기',
  meaning: 'Em bé',
  note: 'Hướng dẫn viết...',
  paths: ['M130 55 L130 245', 'M130 150 L205 150']
}
```

Khi backend trả về dữ liệu, frontend ghép dữ liệu API với mẫu luyện viết theo `text`. Nếu một ký tự chưa có mẫu nét tương ứng, màn hình vẫn hiển thị ký tự nhưng báo `Chưa có hướng dẫn nét viết`.

## 5. Trạng thái và hành vi

| Trạng thái | Cách xử lý |
|---|---|
| Đang tải | Hiển thị `Đang tải bảng chữ cái…` |
| API lỗi | Hiển thị thông báo lỗi với `role="alert"` |
| Không có dữ liệu | Không hiển thị lưới ký tự |
| Chọn ký tự | Cập nhật tile active và panel chi tiết |
| Đánh dấu đã học | Lưu danh sách ký tự vào `localStorage` với key `dami-hangul-learned` |
| Phát âm | Dùng `SpeechSynthesisUtterance`, ngôn ngữ `ko-KR` |
| Chuyển nhóm | Chọn ký tự đầu tiên của nhóm mới |
| Chữ tiếp theo | Chuyển tuần tự trong nhóm hiện tại và quay về đầu nhóm khi đến cuối |

## 6. Điều hướng

| Hành động | Đích đến |
|---|---|
| Bảng chữ cái trên sidebar học viên | `/hangul` |
| Luyện nhanh Game Box | `/game-box` |
| Tập viết chữ này | `/hangul/{character}/writing` |
| Trang chủ | `/` |

## 7. Yêu cầu accessibility

- Tab nhóm có `aria-label`.
- Nút phát âm và nút thao tác dùng phần tử `button` native.
- Ký tự Hàn có `lang="ko"`.
- Khu vực chi tiết dùng `aria-live="polite"` để thông báo khi đổi ký tự.
- Lỗi tải dữ liệu dùng `role="alert"`.
- Có thể thao tác bằng bàn phím thông qua các nút native.

## 8. Tiêu chí nghiệm thu

- [ ] Truy cập `/hangul` thấy đủ bốn nhóm chữ.
- [ ] Bốn nhóm có số lượng lần lượt là 10, 11, 14 và 5.
- [ ] Chọn một chữ cập nhật đúng panel chi tiết.
- [ ] Hiển thị đúng số nét theo dữ liệu mẫu.
- [ ] Nghe chuẩn và nghe chậm tạo tốc độ phát âm khác nhau.
- [ ] Đánh dấu đã học rồi tải lại trang vẫn giữ trạng thái.
- [ ] Nút `Tập viết chữ này` mở đúng route luyện viết.
- [ ] Responsive không làm tràn lưới trên mobile.
- [ ] Khi API lỗi, người dùng nhận được thông báo rõ ràng.

## 9. Phạm vi chưa bao gồm trong màn này

- Đồng bộ trạng thái đã học lên tài khoản backend.
- Upload và quản lý file audio thật.
- Chấm điểm phát âm.
- Quản lý nội dung Hangul dành cho admin; phần đó nằm ở route `/admin/catalog/hangul` hoặc `/manage/catalog/hangul`.

## 10. Nguồn tham chiếu

- Đặc tả nghiệp vụ Hangul do người dùng cung cấp.
- Component: `HangulListPage.jsx`.
- Dữ liệu luyện viết: `practiceLetters.js`.
- API: `hangulApi.js`.
