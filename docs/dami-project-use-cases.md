# Dami — Use case, màn hình và bốn luồng chính

**Mốc đối chiếu ngày 10/12/2026.** Frontend tại `137bf30` cùng các thay đổi điều hướng trong workspace. Backend tại `bf2c79b`. Tài liệu được lập từ bộ định tuyến, màn hình, mã gọi API, controller, cấu hình bảo mật và OpenAPI hiện có.

## 1. Cách đọc phạm vi

- **API + màn** nghĩa là có đường gọi từ giao diện và có handler tương ứng trong mã nguồn. Đây là kết quả đối chiếu tĩnh.
- **API riêng** nghĩa là có handler, còn màn hiện tại chỉ dùng một phần hoặc không gọi thao tác đó.
- **Cục bộ** nghĩa là giao diện dùng dữ liệu trong mã nguồn, `localStorage`, `sessionStorage` hoặc trình phát của trình duyệt.
- **Demo dev** chỉ áp dụng khi chạy Vite dev và đặt `VITE_LEARNING_CATALOG_API=false`.
- **Dự kiến** nghĩa là use case có trong hợp đồng hoặc menu dự trù và còn thiếu đường thực thi tương ứng.

## 2. Tác nhân và quyền

| Tác nhân | Điểm vào | Quyền thể hiện trong mã hiện tại |
| --- | --- | --- |
| Khách | `#/`, `#/study`, `#/login`, `#/register` | Xem tài nguyên công khai, danh mục và các hoạt động mẫu được mở. Một số chức năng học yêu cầu phiên Learner. |
| Student / Learner | `#/study` | Học bốn mô-đun, xem tiến độ phiên, cấu hình thiết bị. Tài khoản Learner dùng được các API dành riêng cho nhận diện, ngữ pháp, phát âm, góc học, nhật ký và hành trình. |
| Expert | `#/workspace` trong demo dev | Sửa bản nháp hoặc bản bị trả sửa, xem trước và gửi duyệt. Quy trình đang lưu trong phiên trình duyệt. |
| Manager | `#/manage/catalog` khi dùng API, `#/review` là điểm vào demo | Quản lý ba danh mục Hangul, TOPIK, Shadowing theo mô-đun được giao. Demo kiểm duyệt nội dung Expert có danh sách và chi tiết riêng. |
| Admin | `#/admin/catalog` khi dùng API, `#/accounts` trong demo | Xem tổng quan học liệu. Màn `#/accounts` trong chế độ API cập nhật quyền của Manager đã cấu hình. Demo cho thao tác trên tài khoản mẫu. |

API dùng cookie phiên. Các yêu cầu ghi đi qua kiểm tra CSRF. Backend kiểm tra quyền theo mô-đun cho Manager và quyền Admin trước thao tác quản trị. Các API riêng của Learner yêu cầu vai trò Learner. Các thao tác công khai và phạm vi route chính xác nằm trong phần kiểm kê API cuối tài liệu.

## 3. Kiểm kê màn hình và trạng thái giao diện

Các URL trong bảng dùng hash route. Các tab, biểu mẫu, kết quả và trạng thái bên dưới có thể dùng chung URL với màn chính.

| Mã màn | URL | Màn hình và trạng thái có thể thấy |
| --- | --- | --- |
| S01 | `#/` | Trang giới thiệu. Đổi VI/EN, các mục giới thiệu và lối vào bốn luồng. |
| S02 | `#/login` | Đăng nhập. Có hiện/ẩn mật khẩu, trạng thái đang xử lý hoặc lỗi. Chế độ API đưa về trang chính đúng vai trò. |
| S03 | `#/register` | Đăng ký với tên, email, mật khẩu. Chế độ API gửi biểu mẫu và hiện phản hồi. |
| S04 | `#/study` | Trang chính Student. Mục tiêu Hangul, thẻ bốn luồng, tìm bài mẫu và gợi ý mô-đun tiếp theo. Staff có lối **Xem trang học**. |
| S05 | `#/account` | Hồ sơ API với email và sửa tên hiển thị. Các trạng thái đang tải, lỗi và cần đăng nhập. Khi tắt API học liệu, trang này hiển thị màn kiểm tra kết nối backend. |
| S06 | `#/settings` | Hồ sơ cục bộ, hình đại diện, mục tiêu Hangul, cấp độ TOPIK, lưới, màu nét, gợi ý, bạn đồng hành, âm thanh, rung, tông màu, cỡ chữ, giảm chuyển động, xuất JSON và phiên bản. |
| S07 | `#/progress` | Tiến độ phiên của bốn mô-đun với ba trạng thái và liên kết về điểm vào từng luồng. |
| S08 | `#/practise` | Luyện viết. Chọn chữ, theo mẫu hoặc nhớ rồi viết, nghe âm, xem từ/nghĩa và thứ tự nét, viết/xóa, chuyển chữ, xác nhận hoàn thành. |
| S09 | `#/hangul` | Danh mục chữ có phân trang, trạng thái tải, trống hoặc lỗi. |
| S10 | `#/hangul/:code/writing` | Vùng vẽ theo mẫu nét của một chữ. Có lối về danh mục và xử lý lỗi không tải được mẫu. |
| S11 | `#/recognize` | Chọn cấu hình nhận diện, làm câu hỏi, tới/lùi câu, nộp đủ câu, xem kết quả và bắt đầu lượt khác. |
| S12 | `#/learn/reading` | Giới thiệu bài đọc mẫu và trạng thái đã học. |
| S13 | `#/learn/reading/practice` | Đoạn mẫu, bản dịch mở rộng, ghi chú mẫu câu, câu hỏi đọc hiểu, phản hồi đúng/sai và thử lại. |
| S14 | `#/grammar` | Chọn cấp độ, tìm và lọc theo chủ điểm/trạng thái, xem giải thích và ví dụ, xem tổng hợp và đánh dấu đã thuộc. |
| S15 | `#/learn/topik` | Danh mục đề, TOPIK I/II, luyện tập hoặc thi tính giờ. Hai tab từ vựng và luyện theo dạng đang vô hiệu. |
| S16 | `#/learn/topik/set/:id?mode=practice` hoặc `?mode=exam` | Cùng route có trạng thái bắt đầu, trả lời câu nghe/đọc, thời gian còn lại khi thi, đang chấm, lỗi, điểm theo nhóm, đáp án và làm lại. |
| S17 | `#/learn/shadowing` | Danh mục Shadowing video đã công bố. |
| S18 | `#/learn/shadowing/:id` | Trình phát YouTube, nút về danh mục, danh sách mốc, câu hiện tại, phát lại, phiên âm, bản dịch, tải lời luyện, video gốc và xác nhận hoàn thành. |
| S19 | `#/community-shadowing` | Điểm vào cộng đồng của cùng danh mục video đã công bố. |
| S20 | `#/community-shadowing/:id` | Màn luyện video dùng cùng trình phát và giữ đường quay lại danh mục cộng đồng. |
| S21 | `#/pronunciation` | Lộ trình theo chặng, danh sách bài, phiên luyện và bảng âm Hangul. Âm mẫu dùng audio hoặc giọng của thiết bị. |
| S22 | `#/study-room` | Bốn tab Lộ trình phát âm, Giáo trình Hàn ngữ, TOPIK và Đọc hiểu. Chọn bộ học để xem bài và số mục đã học. |
| S23 | `#/journal` | Bốn tab Postcards, Sticker, Nhật ký viết và Khu vườn. Nhật ký viết cho tạo, xem danh sách và xóa có xác nhận. Khu vườn dẫn tới Hành trình. |
| S24 | `#/achievements` | Chuỗi ngày học, kỷ lục, XP, chữ đã thuộc, lộ trình và huy hiệu. |
| S25 | `#/library` | Tìm tài liệu theo tên, mô tả hoặc chủ đề. Thẻ tài liệu dẫn tới màn học hiện có. |
| S26 | `#/podcasts` | Tìm kênh hoặc tập, sắp xếp, mở nền tảng phát hành và sao chép liên kết. |
| S27 | `#/books?q=:keyword` | Danh mục sách, tìm theo tên/đơn vị phát hành/nhà bán và mở liên kết sản phẩm. Tham số `q` là tùy chọn. |
| S28 | `#/blog` | Danh sách bài blog và ô tìm sách hoặc gợi ý lọc sách. |
| S29 | `#/blog/:slug` | Chi tiết bài, liên kết tới hoạt động liên quan và tìm sách. Mã sai mở trạng thái không tìm thấy bài. |
| S30 | `#/tutors` | Hồ sơ minh họa, tìm kiếm, lọc khu vực/chuyên môn, mở nội dung lớp và đi tới biểu mẫu gia sư. |
| S31 | `#/tutors/apply` | Tạo và lưu nháp hồ sơ dạy trong phiên, kiểm tra trường bắt buộc. |
| S32 | `#/workspace` | Danh sách Expert trong demo, bộ lọc trạng thái. |
| S33 | `#/workspace/:module` | Chi tiết Expert trong demo, lưu nháp, xem trước, gửi duyệt và xem lý do trả sửa. Mô-đun gồm `hangul`, `reading`, `topik`, `shadowing`. |
| S34 | `#/review` | Hàng chờ Manager trong demo, có lọc bản đã gửi, trả sửa hoặc công bố. |
| S35 | `#/review/:module` | Chi tiết bản gửi trong demo, duyệt hoặc trả sửa kèm lý do. |
| S36 | `#/manage/catalog` | Tổng quan danh mục trong quyền Manager. |
| S37 | `#/manage/catalog/hangul` | Ngân hàng chữ. Tìm, thêm/sửa, lưu nháp, công bố, ngừng công bố và xem màn Student. |
| S38 | `#/manage/catalog/topik` | Quản lý đề. Biểu mẫu tiêu đề, cấp độ, thời lượng, câu nghe/đọc, lựa chọn và đáp án. |
| S39 | `#/manage/catalog/shadowing` | Quản lý video. Biểu mẫu mã YouTube, nguồn, điểm kết thúc, mốc, nội dung, phiên âm và bản dịch. |
| S40 | `#/admin/catalog` | Tổng quan học liệu cho Admin. |
| S41 | `#/admin/catalog/hangul`, `/topik`, `/shadowing` | Chi tiết ba danh mục Admin có thể đọc. Các hậu tố nối sau `#/admin/catalog`. |
| S42 | `#/accounts` | Phân quyền học liệu Manager qua API. Demo hiển thị danh sách tài khoản mẫu và quyền Expert/Manager. |
| S43 | Theo URL đang mở | Màn trạng thái dùng chung cho không có quyền, không tìm thấy, chưa gửi duyệt, video hoặc đề chưa công bố, học liệu đang tải và lỗi tải. |

**URL tương thích:** `#/learn/hangul` và `#/learn/hangul/practice` mở S08. `#/learn/topik/practice` mở bộ đề `demo`. `#/learn/shadowing/practice` mở video `greetings`. Router cũng nhận đường dẫn thường khi URL chưa có hash. **Game Box** và **Chế độ lớp học** là mục menu vô hiệu và chưa có màn riêng.

## 4. Bốn main workflow

### 4.1. Luyện viết Hangul

```mermaid
flowchart LR
  H["S04 Trang chính"] --> W["S08 Luyện viết"]
  W -->|"Chọn chữ và chế độ"| C["Bảng vẽ nét"]
  C -->|"Vẽ ít nhất một nét"| A["Xác nhận đã luyện"]
  A --> P["S07 Tiến độ phiên"]
  W --> L["S09 Danh mục chữ"]
  L --> T["S10 Mẫu nét theo chữ"]
  W --> R["S11 Phiên nhận diện"]
  M["S37 Manager quản lý chữ"] -->|"Công bố"| W
```

- **Đầu vào:** danh mục chữ công bố từ `GET /api/v1/hangul` hoặc dữ liệu demo. Bảng vẽ áp dụng các tùy chọn thiết bị trên S06.
- **Luồng chính:** chọn chữ và chế độ → vẽ → theo dõi mục tiêu chữ trong ngày → xác nhận xong. Tiến độ chung đi từ đang học sang hoàn thành trong phiên.
- **Nhánh:** có thể tra chữ theo danh mục hoặc thử phiên nhận diện API. Danh mục trống và lỗi tải có trạng thái riêng. Âm mẫu tùy khả năng của thiết bị.
- **Quản lý:** bản nháp chữ có thông tin chữ, âm đọc, từ mẫu, nghĩa, hướng dẫn và mẫu SVG. Bản sửa chỉ vào màn học sau khi Manager công bố.

### 4.2. Đọc hiểu & Ngữ pháp

```mermaid
flowchart LR
  H["S04 Trang chính"] --> I["S12 Giới thiệu bài đọc"]
  I --> R["S13 Đọc đoạn và trả lời"]
  R -->|"Kiểm tra đáp án"| F["Phản hồi đúng hoặc sai"]
  F -->|"Đổi lựa chọn"| R
  F --> P["S07 Tiến độ phiên"]
  R <-->|"Tra cứu / quay lại"| G["S14 Ngữ pháp"]
  G -->|"Learner đánh dấu"| A["Đã thuộc chủ điểm"]
```

- **Đầu vào:** một bài đọc mẫu trong frontend. Danh mục và trạng thái ngữ pháp lấy từ API Learner.
- **Luồng chính:** mở bài, đọc nội dung, mở bản dịch nếu cần, chọn đáp án và kiểm tra. Việc đã kiểm tra ghi nhận đã làm bài, kể cả khi đáp án sai.
- **Nhánh:** lọc ngữ pháp theo cấp độ, chủ điểm, từ khóa và trạng thái. Thao tác đánh dấu thuộc lưu riêng trên backend.
- **Quản lý:** bài Đọc hiểu có quy trình Expert → Manager trong demo. Hàng chờ và công bố bài đọc toàn phần theo các UC Reading vẫn thuộc hợp đồng dự kiến.

### 4.3. Luyện thi TOPIK

```mermaid
flowchart LR
  H["S04 Trang chính"] --> D["S15 Danh mục đề"]
  D -->|"Cấp độ, chế độ và bộ đề"| T["S16 Bắt đầu làm bài"]
  T --> Q["Trả lời câu nghe và đọc"]
  Q -->|"Nộp hoặc hết giờ khi thi"| S["Chấm bài"]
  S -->|"Thành công"| K["Điểm theo phần và đáp án"]
  S -->|"Lỗi hoặc phiên bản thay đổi"| E["Nộp lại hoặc bắt đầu lượt mới"]
  K --> P["S07 Tiến độ phiên"]
  M["S38 Manager quản lý đề"] -->|"Công bố"| D
```

- **Đầu vào:** cấp độ TOPIK I/II, chế độ và bộ đề đang công bố. Lượt hiện tại giữ câu hỏi, câu trả lời và thời hạn thi ở trình duyệt.
- **Luồng chính:** vào đề → bắt đầu → nghe/đọc và chọn → nộp hoặc hết giờ → xem điểm và đáp án. API nhận mã phiên bản và câu trả lời ở `POST /api/v1/topik/tests/{id}/result`.
- **Nhánh:** luyện tập bỏ đồng hồ. Khi lỗi chấm hoặc đề đổi phiên bản, màn giữ phản hồi và cho nộp lại hoặc làm lượt mới. Lịch sử lượt thi trên máy chủ và luyện theo dạng là phần dự kiến.
- **Quản lý:** Manager soạn câu trong bộ đề cùng đáp án, lưu nháp, công bố hoặc ngừng công bố.

### 4.4. Video Shadowing

```mermaid
flowchart LR
  H["S04 Trang chính"] --> D["S17 Danh mục Video"]
  C["S19 Danh mục Cộng đồng"] --> V["S18 hoặc S20 Màn luyện"]
  D --> V
  V -->|"Chọn mốc và nhắc theo"| Q["Câu đang luyện"]
  V -->|"Trình phát lỗi"| Y["Video gốc tại mốc trên YouTube"]
  Q -->|"Đánh dấu đã luyện xong"| P["S07 Tiến độ phiên"]
  M["S39 Manager quản lý video"] -->|"Công bố"| D
```

- **Đầu vào:** một video đã công bố và các mốc tiếng Hàn từ `GET /api/v1/video/lessons`. Hai danh mục dùng cùng nguồn, có đích quay lại riêng.
- **Luồng chính:** chọn video → chọn mốc → nghe, phát lại và nhắc theo → đánh dấu hoàn thành. Có thể tải tệp lời luyện và bật/tắt phiên âm hoặc bản dịch.
- **Nhánh:** liên kết video gốc cho phép xem ngoài ứng dụng. Tiến độ theo video và hoàn thành mô-đun lưu trong phiên.
- **Quản lý:** Manager nhập mã video, mốc tăng dần trước điểm kết thúc, câu tiếng Hàn và bản dịch. Thu âm, chính tả và ghi chú theo đoạn nằm trong hợp đồng dự kiến.

### 4.5. Điểm dùng chung giữa bốn luồng

- Trang chính và Tiến độ dùng cùng điểm vào mô-đun. Các màn học chính liên kết sang mô-đun khác và màn bổ trợ tương ứng.
- Ba danh mục Hangul, TOPIK và Shadowing dùng quy trình lưu nháp → công bố hoặc ngừng công bố. Việc sửa nháp giữ bản Student hiện tại. Admin phân quyền Manager theo mô-đun.
- Tiến độ phiên và dữ liệu Hành trình lấy từ hai nguồn. Tiến độ phiên phản ánh thao tác ở bốn luồng. Hành trình hiển thị dữ liệu của API Learner.

## 5. Use case có màn hoặc thao tác bổ sung

Các mã `EXT` dưới đây là mã lập tài liệu để tham chiếu màn. Danh sách UC01–UC84 theo hợp đồng nằm ở phần tiếp theo.

| Mã | Tác nhân và use case | Màn | Thực tế hiện tại |
| --- | --- | --- | --- |
| EXT01 | Khách đổi ngôn ngữ trang giới thiệu và vào học | S01, S04 | Cục bộ. Tùy chọn VI/EN của trang giới thiệu lưu trên thiết bị. |
| EXT02 | Student lọc bài mẫu và học tiếp | S04, S07 | Cục bộ. Gợi ý mô-đun đầu tiên chưa hoàn thành và hiển thị tình trạng trong phiên. |
| EXT03 | Student tùy chỉnh trải nghiệm luyện viết và xuất dữ liệu | S06, S08 | Cục bộ. Thông tin thiết bị và mục tiêu lưu cục bộ. Xuất JSON cài đặt và tiến độ phiên. |
| EXT04 | Learner mở cấu hình và làm phiên nhận diện | S11 | API + màn. Chọn hình thức/số câu, trả lời đủ và nộp để xem kết quả. Backend còn có API đọc lại phiên và kết quả. |
| EXT05 | Learner tìm chủ điểm và xem mức thuộc | S14 | API + màn. Danh mục, tổng hợp và cập nhật trạng thái. API đọc chi tiết theo mã có handler, màn hiện hiển thị từ danh mục. |
| EXT06 | Learner xem chặng, bài và bảng âm | S21 | API + màn. Chọn chặng để lấy bài hoặc tra bảng âm. API chi tiết bài có handler riêng. |
| EXT07 | Learner bắt đầu và hoàn thành phiên luyện âm | S21 | API + màn. Xác nhận các âm đã luyện. Có API đọc phiên. Màn dùng nghe mẫu và tự xác nhận. |
| EXT08 | Learner duyệt Góc học | S22 | API + màn. Chọn nhóm, bộ học và xem số mục đã học của từng bài. |
| EXT09 | Learner xem Postcards và Sticker | S23 | API + màn. Hiển thị mục đã hoặc chưa mở khóa. |
| EXT10 | Learner tạo, xem và xóa nhật ký viết | S23 | API + màn. Có xác nhận trước khi xóa. GET theo ID và PUT chỉnh sửa có API riêng. |
| EXT11 | Learner mở Khu vườn | S23, S24 | Tab giới thiệu dẫn tới Hành trình. Chức năng vườn theo UC25 vẫn dự kiến. |
| EXT12 | Learner xem Hành trình, lộ trình và huy hiệu | S24 | API + màn. Đọc tổng hợp, lộ trình và huy hiệu. |
| EXT13 | Khách hoặc Student tra thư viện | S25 | Cục bộ. Tìm tài liệu rồi mở màn học tương ứng. |
| EXT14 | Khách hoặc Student tìm và chia sẻ video/podcast | S26 | Cục bộ. Sắp xếp, mở liên kết gốc, sao chép hoặc sao chép thủ công khi clipboard lỗi. |
| EXT15 | Khách hoặc Student tìm sách bản quyền | S27 | Cục bộ. Tìm tên, đơn vị phát hành hoặc nhà bán rồi mở trang sản phẩm. |
| EXT16 | Khách hoặc Student đọc Blog và chuyển sang bài luyện hoặc sách | S28, S29 | Cục bộ. Đọc bài theo slug, mở hoạt động liên quan hoặc chuyển bộ lọc qua `q`. |
| EXT17 | Khách hoặc Student tìm gia sư và xem lớp | S30 | Dữ liệu minh họa. Tìm, kết hợp bộ lọc, mở thông tin lớp và thời lượng. |
| EXT18 | Người dùng lưu nháp đăng ký gia sư | S31 | Cục bộ theo phiên. Có kiểm tra trường bắt buộc. |
| EXT19 | Student dùng danh mục Shadowing cộng đồng | S19, S20 | API + màn khi bật API. Cùng nguồn video công bố, giữ điều hướng riêng. |
| EXT20 | Expert và Manager thử quy trình gửi duyệt | S32–S35 | Demo dev. Expert lưu/gửi, Manager duyệt hoặc trả sửa, nội dung công bố mẫu hiện trên Trang chính. |
| EXT21 | Manager quản lý danh mục học liệu và xem trước màn Student | S36–S39 | API + màn. Lưu nháp, công bố, ngừng công bố, có kiểm tra phiên bản khi ghi. |
| EXT22 | Admin theo dõi học liệu và cấp/thu hồi quyền Manager | S40–S42 | API + màn với tài khoản Manager đã cấu hình. Khu quản trị tài khoản tổng quát là phần dự kiến. |
| EXT23 | Khách hoặc nhân viên kiểm tra tình trạng backend | S05 | API `GET /api/health` khi dùng màn tài khoản kiểm tra kết nối. |
| EXT24 | Người dùng đăng xuất, báo lỗi truy cập hoặc phục hồi khi tải lỗi | S02, S43 | Có lối đăng nhập, Thử lại hoặc quay về theo trạng thái cụ thể. Không phải tất cả màn đều có nút thử lại riêng. |

## 6. Danh mục đầy đủ UC01–UC84

Mỗi dòng ghi đường thực thi quan sát được và số thao tác OpenAPI liên kết có handler. Số liệu chỉ tính các tuyến gắn với mã UC trong OpenAPI hoặc bảng ánh xạ API. Khi giao diện dùng tuyến khác, khả năng hiện có được ghi trong cột giữa.

### Nền tảng và tài khoản

| Mã | Use case | Màn, điều kiện và kết quả hiện tại | Handler trên tuyến của UC |
| --- | --- | --- | --- |
| UC01 | Đăng ký tài khoản | S03 · API + màn, gửi biểu mẫu và nhận phản hồi. | 1/1 |
| UC02 | Đăng nhập | S02 · API + màn, mở điểm vào theo vai trò. | 1/1 |
| UC03 | Đăng xuất | Thanh đầu trang · API + màn, đóng phiên rồi về Trang chính. | 1/1 |
| UC04 | Yêu cầu đặt lại mật khẩu | Dự kiến, chưa có màn yêu cầu email. | 0/1 |
| UC05 | Đặt lại mật khẩu | Dự kiến, chưa có màn đặt lại từ token. | 0/1 |
| UC06 | Xem và cập nhật hồ sơ | S05 · API + màn, đọc và sửa tên hồ sơ. | 2/2 |
| UC07 | Thiết lập tùy chọn chung | S06 · Cục bộ theo thiết bị. API tùy chọn tài khoản có handler riêng. | 2/2 |
| UC08 | Quản lý tài khoản và quyền theo mô-đun | S42 · API + màn cho phân quyền Manager đã cấu hình. Danh sách tài khoản, khóa và mở khóa thật còn dự kiến. | 0/5 |

### Luyện viết Hangul

| Mã | Use case | Màn, điều kiện và kết quả hiện tại | Handler trên tuyến của UC |
| --- | --- | --- | --- |
| UC09 | Quản lý chữ Hangul và mẫu nét | S37 · API + màn quản lý chữ và nét theo vai trò Manager. | 0/10 |
| UC10 | Quản lý bộ từ luyện viết | Dự kiến bộ từ luyện viết. S08 có từ ví dụ đi cùng chữ. | 0/10 |
| UC11 | Quản lý chính sách ôn nhớ | Dự kiến chính sách ôn nhớ. | 0/5 |
| UC12 | Gắn và kiểm tra âm mẫu | S08 · Cục bộ, nghe âm do trình duyệt đọc. Đính kèm âm riêng còn dự kiến. | 0/4 |
| UC13 | Xem trước và làm thử bộ học | S33 · Demo dev xem trước bản nội dung. Làm thử phiên bản bộ học còn dự kiến. | 0/7 |
| UC14 | Gửi duyệt, kiểm duyệt và phát hành bộ học | S32–S37 · Demo Expert gửi/Manager duyệt. API hiện cho Manager quản lý và công bố chữ. | 0/9 |
| UC15 | Tìm và chọn bộ học | S08–S09 · Chọn chữ trong danh mục. Bộ học phiên bản riêng còn dự kiến. | 0/2 |
| UC16 | Tra cứu chữ hoặc từ trong bộ học | S08–S10 · API + màn xem chữ, từ ví dụ và mẫu nét. | 0/3 |
| UC17 | Luyện viết theo mẫu | S08, S10 · Vùng vẽ theo mẫu. Nhận và chấm nét phía máy chủ còn dự kiến. | 0/5 |
| UC18 | Tự viết không có gợi ý | S08 · Chế độ nhớ rồi viết với tùy chọn gợi ý. | 0/3 |
| UC19 | Thực hiện thử thách viết tính giờ | Dự kiến thử thách viết tính giờ. | 0/3 |
| UC20 | Luyện nhận diện chữ hoặc âm | S11 · API + màn với phiên nhận diện riêng. | 0/2 |
| UC21 | Xem kết quả phiên học | S08 · Cục bộ xác nhận hoàn thành. S11 có kết quả nhận diện qua API. | 0/2 |
| UC22 | Chọn mục đến hạn để ôn | Dự kiến danh sách đến hạn. | 0/1 |
| UC23 | Thực hiện phiên ôn và cập nhật lịch | Dự kiến phiên ôn và cập nhật lịch. | 0/2 |
| UC24 | Thiết lập mục tiêu học của mô-đun | S06, S08 · Cục bộ, đặt mục tiêu và đếm chữ trong ngày. | 0/2 |
| UC25 | Theo dõi khu vườn và mức thuộc | S23 · Tab Khu vườn dẫn S24. Dữ liệu khu vườn riêng còn dự kiến. | 0/1 |
| UC26 | Tra cứu lịch sử học và ôn | S07 · Cục bộ theo dõi tình trạng học. Lịch sử từng lượt còn dự kiến. | 0/3 |
| UC27 | Theo dõi và xuất báo cáo học viết | Dự kiến báo cáo và xuất báo cáo. | 0/2 |

### Đọc hiểu và Ngữ pháp

| Mã | Use case | Màn, điều kiện và kết quả hiện tại | Handler trên tuyến của UC |
| --- | --- | --- | --- |
| UC28 | Quản lý bài đọc và chú giải | S33 · Demo dev sửa nội dung mẫu. API quản lý bài đọc và chú giải còn dự kiến. | 0/5 |
| UC29 | Quản lý chủ điểm ngữ pháp | S14 · Có danh mục Learner. Biên tập chủ điểm dành cho Expert còn dự kiến. | 0/5 |
| UC30 | Quản lý bài tập đọc và ngữ pháp | Dự kiến quản lý câu hỏi và bài tập Reading. | 0/5 |
| UC31 | Gắn và kiểm tra tài nguyên bài đọc | Dự kiến gắn tài nguyên cho bài đọc. | 0/2 |
| UC32 | Liên kết ngữ pháp với bài đọc | S13 · Mẫu ngữ pháp đi kèm nội dung viết sẵn. API gắn chủ điểm còn dự kiến. | 0/2 |
| UC33 | Xem trước bài đọc và bài tập | S33 · Demo dev xem trước nội dung mẫu. Xem trước bài và bài tập phiên bản API còn dự kiến. | 0/2 |
| UC34 | Gửi duyệt, kiểm duyệt và phát hành bài đọc | S33, S35 · Demo dev gửi, trả sửa và duyệt. Công bố bài đọc qua API còn dự kiến. | 0/9 |
| UC35 | Tìm và chọn bài đọc theo trình độ | S12 · Có bài mẫu. Danh mục bài đọc theo trình độ còn dự kiến. | 0/2 |
| UC36 | Đọc bài với chú thích tùy chọn | S13 · Cục bộ, người học mở bản dịch và xem mẫu câu. | 0/1 |
| UC37 | Tra cứu nghĩa trong ngữ cảnh | S13 · Có chú thích tĩnh. Tra theo vị trí từ qua API còn dự kiến. | 0/1 |
| UC38 | Học chủ điểm ngữ pháp liên quan | S13–S14 · Có mẫu câu trong bài và màn tra. API liên kết chủ điểm với bài còn dự kiến. | 0/1 |
| UC39 | Làm bài tập ứng dụng ngữ pháp | Dự kiến phiên bài tập ngữ pháp. S14 cho xem ví dụ và đổi trạng thái. | 0/2 |
| UC40 | Làm bài kiểm tra đọc hiểu | S13 · Cục bộ, kiểm tra câu trả lời bài đọc mẫu. | 0/2 |
| UC41 | Xem kết quả và lời giải đọc hiểu | S13 · Cục bộ, phản hồi đúng/sai. Kết quả/lời giải theo lượt API còn dự kiến. | 0/2 |
| UC42 | Quản lý ghi chú bài đọc cá nhân | Dự kiến ghi chú theo bài. Nhật ký viết S23 là chức năng riêng. | 0/5 |
| UC43 | Đưa chủ điểm chưa vững vào lịch ôn | S14 · Xem/lọc mục cần ôn nếu API trả trạng thái. UI chỉ ghi đã thuộc. | 0/1 |
| UC44 | Ôn ngữ pháp đến hạn | Dự kiến phiên ôn ngữ pháp đến hạn. | 0/3 |
| UC45 | Theo dõi tiến độ đọc và ngữ pháp | S07, S14 · Tiến độ phiên và tổng hợp ngữ pháp qua API. Lịch sử lượt đọc còn dự kiến. | 0/2 |
| UC46 | Phân tích hiệu quả bài đọc | Dự kiến báo cáo hiệu quả bài đọc. | 0/2 |

### Luyện thi TOPIK

| Mã | Use case | Màn, điều kiện và kết quả hiện tại | Handler trên tuyến của UC |
| --- | --- | --- | --- |
| UC47 | Quản lý câu hỏi thi TOPIK | S38 · API + màn sửa câu cùng bộ đề. Ngân hàng câu hỏi độc lập còn dự kiến. | 0/5 |
| UC48 | Quản lý đề thi và cấu trúc chấm | S38 · API + màn cho tên, cấp độ, thời lượng, câu hỏi và đáp án. | 0/5 |
| UC49 | Quản lý bộ luyện theo dạng | Dự kiến bộ luyện theo dạng. Tab tương ứng đang vô hiệu. | 0/5 |
| UC50 | Nhập và kiểm tra câu hỏi hàng loạt | Dự kiến nhập hàng loạt. | 0/3 |
| UC51 | Gắn và kiểm tra âm thanh đề thi | S38 · Lưu lời đọc mẫu của câu nghe. Upload tệp âm thanh độc lập còn dự kiến. | 0/2 |
| UC52 | Làm thử đề trước khi công bố | S38 · Có lối sang màn Student xem học liệu công bố. Lượt thử bản nháp riêng còn dự kiến. | 0/2 |
| UC53 | Gửi duyệt, kiểm duyệt và phát hành đề | S33, S35 · Demo gửi duyệt. S38 có API Manager công bố trực tiếp. | 0/9 |
| UC54 | Tìm và chọn đề TOPIK | S15 · API + màn danh sách đề. Đọc đề theo code riêng còn dự kiến. | 1/2 |
| UC55 | Chọn chế độ và bắt đầu lượt thi | S15–S16 · Chọn chế độ, bắt đầu và lưu lượt ở trình duyệt. | 0/1 |
| UC56 | Làm phần nghe TOPIK | S16 · Trả lời câu nghe, dùng giọng đọc tiếng Hàn của thiết bị. | 0/2 |
| UC57 | Làm phần đọc TOPIK | S16 · Đọc đoạn và chọn đáp án. | 0/2 |
| UC58 | Rà soát bài trước khi nộp | S16 · Xem lại và đổi lựa chọn trước nộp. Màn rà soát và gắn cờ riêng còn dự kiến. | 0/2 |
| UC59 | Nộp và chốt lượt thi | S16 · API chấm theo bản đề hoặc chấm mẫu. Hết giờ xử lý từ trình duyệt. | 0/1 |
| UC60 | Xem kết quả theo kỹ năng | S16 · Điểm từng phần và trạng thái kết quả. | 0/1 |
| UC61 | Xem lời giải câu thi | S16 · Xem đáp án đúng. Lời giải chi tiết qua API riêng còn dự kiến. | 0/1 |
| UC62 | Thiết lập phiên luyện theo dạng | Dự kiến cấu hình phiên luyện theo dạng. | 0/1 |
| UC63 | Hoàn thành phiên luyện theo dạng | Dự kiến nộp và đọc kết quả luyện theo dạng. | 0/3 |
| UC64 | Tra cứu và so sánh lịch sử thi | Dự kiến lịch sử và so sánh lượt thi trên máy chủ. | 0/2 |
| UC65 | Phân tích chất lượng đề thi | Dự kiến báo cáo chất lượng đề. | 0/2 |

### Video Shadowing

| Mã | Use case | Màn, điều kiện và kết quả hiện tại | Handler trên tuyến của UC |
| --- | --- | --- | --- |
| UC66 | Quản lý bài học video | S39 · API + màn quản lý video và thông tin nguồn. | 0/5 |
| UC67 | Quản lý đoạn phụ đề có timestamp | S39 · API + màn chỉnh danh sách mốc thời gian và câu. | 0/5 |
| UC68 | Quản lý hướng dẫn luyện video | S39, S18 · Có dữ liệu mốc và thao tác luyện. Biên tập hướng dẫn độc lập còn dự kiến. | 0/5 |
| UC69 | Nhập phụ đề từ văn bản hoặc tệp | Dự kiến nhập phụ đề hàng loạt. Hiện điền mốc từng dòng trong biểu mẫu. | 0/2 |
| UC70 | Bổ sung bản dịch song ngữ | S39 · Nhập bản dịch và phiên âm từng mốc. | 0/2 |
| UC71 | Kiểm tra đồng bộ video và phụ đề | S18, S20 · Kiểm tra khi phát bản công bố. Phiên thử/đồng bộ chuyên biệt còn dự kiến. | 0/2 |
| UC72 | Gửi duyệt, kiểm duyệt và phát hành video | S33, S35 · Demo gửi duyệt. S39 có API Manager công bố trực tiếp. | 0/9 |
| UC73 | Tìm và chọn bài video | S17, S19 · API + màn chọn video đã công bố. | 1/2 |
| UC74 | Xem hướng dẫn và bắt đầu phiên video | S18, S20 · Mở trình phát và mốc luyện trong trình duyệt. Phiên máy chủ còn dự kiến. | 0/2 |
| UC75 | Học video với phụ đề song ngữ | S18, S20 · Đồng bộ câu theo thời điểm phát, bật/tắt bản dịch. | 0/2 |
| UC76 | Luyện nghe lặp theo đoạn | S18, S20 · Chọn mốc và phát lại câu. | 0/1 |
| UC77 | Ghi âm và tự đối chiếu shadowing | Dự kiến thu âm và đối chiếu bản thu. | 0/2 |
| UC78 | Nghe chép theo phụ đề | Dự kiến nghe chép. | 0/2 |
| UC79 | Đánh dấu và mở lại đoạn cần luyện | Dự kiến đánh dấu mốc như mục ôn độc lập. Màn hiện có lưu mốc gần nhất khi chọn. | 0/3 |
| UC80 | Ghi và sửa ghi chú theo đoạn | Dự kiến ghi chú theo đoạn. | 0/2 |
| UC81 | Tiếp tục bài video đang học | S18, S20 · Tiếp tục mốc theo tiến độ phiên nếu nội dung còn khớp. | 0/2 |
| UC82 | Hoàn thành phiên học video | S18, S20 · Tự xác nhận hoàn thành trong phiên. | 0/1 |
| UC83 | Tra cứu tiến độ và bản thu cũ | S07 · Tiến độ phiên. Lịch sử và bản thu cũ còn dự kiến. | 0/3 |
| UC84 | Phân tích hiệu quả bài video | Dự kiến báo cáo video và xuất báo cáo. | 0/2 |

## 7. Kiểm kê toàn bộ thao tác OpenAPI

Có **265 thao tác**. OpenAPI đánh dấu **48 implemented** và **217 planned**. Đối chiếu tĩnh thấy **55 thao tác khớp handler** trong 14 controller và cấu hình Spring Security. So khớp theo HTTP method và hình dạng đường dẫn, bỏ qua khác biệt tên tham số path. Cột handler không xác nhận kiểm thử runtime.

### Chênh lệch giữa hợp đồng và mã

- `POST /api/v1/auth/register` · OpenAPI `planned` · Có handler `AuthController.java`.
- `POST /api/v1/auth/login` · OpenAPI `planned` · Có handler `AuthController.java`.
- `DELETE /api/v1/auth/session` · OpenAPI `planned` · Có handler `AuthController.java`.
- `GET /api/v1/me` · OpenAPI `planned` · Có handler `AccountController.java`.
- `PATCH /api/v1/me` · OpenAPI `planned` · Có handler `AccountController.java`.
- `GET /api/v1/me/preferences` · OpenAPI `planned` · Có handler `AccountController.java`.
- `PUT /api/v1/me/preferences` · OpenAPI `planned` · Có handler `AccountController.java`.

### hangul · 3 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/hangul` | `getPublishedHangul` | implemented | `HangulController.java` |
| `GET /api/v1/hangul/management` | `getManagementHangul` | implemented | `HangulController.java` |
| `PUT /api/v1/hangul/management/{id}` | `putManageHangul` | implemented | `HangulController.java` |

### video · 53 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/video/lessons/management` | `getManagementShadowing` | implemented | `ShadowingController.java` |
| `PUT /api/v1/video/lessons/management/{id}` | `putManageShadowing` | implemented | `ShadowingController.java` |
| `GET /api/v1/video/expert/lessons` | `listExpertVideoLesson` | planned | — |
| `POST /api/v1/video/expert/lessons` | `createVideoLesson` | planned | — |
| `GET /api/v1/video/expert/lessons/{code}` | `getExpertVideoLesson` | planned | — |
| `PUT /api/v1/video/expert/lessons/{code}` | `updateVideoLesson` | planned | — |
| `DELETE /api/v1/video/expert/lessons/{code}` | `deleteVideoLessonDraft` | planned | — |
| `GET /api/v1/video/expert/subtitles` | `listExpertVideoSubtitle` | planned | — |
| `POST /api/v1/video/expert/subtitles` | `createVideoSubtitle` | planned | — |
| `GET /api/v1/video/expert/subtitles/{code}` | `getExpertVideoSubtitle` | planned | — |
| `PUT /api/v1/video/expert/subtitles/{code}` | `updateVideoSubtitle` | planned | — |
| `DELETE /api/v1/video/expert/subtitles/{code}` | `deleteVideoSubtitleDraft` | planned | — |
| `GET /api/v1/video/expert/guides` | `listExpertVideoGuide` | planned | — |
| `POST /api/v1/video/expert/guides` | `createVideoGuide` | planned | — |
| `GET /api/v1/video/expert/guides/{code}` | `getExpertVideoGuide` | planned | — |
| `PUT /api/v1/video/expert/guides/{code}` | `updateVideoGuide` | planned | — |
| `DELETE /api/v1/video/expert/guides/{code}` | `deleteVideoGuideDraft` | planned | — |
| `POST /api/v1/video/expert/lessons/{code}/subtitle-imports` | `previewSubtitleImport` | planned | — |
| `PUT /api/v1/video/expert/lessons/{code}/subtitle-imports/{importId}/confirmation` | `applySubtitleImport` | planned | — |
| `PUT /api/v1/video/expert/subtitles/{code}/translation` | `saveSubtitleTranslation` | planned | — |
| `GET /api/v1/video/expert/subtitles/{code}/translation` | `getSubtitleTranslation` | planned | — |
| `POST /api/v1/video/expert/lessons/{code}/versions/{versionId}/trial` | `checkVideoSubtitleSync` | planned | — |
| `GET /api/v1/video/expert/lessons/{code}/versions/{versionId}/preview` | `previewVideo` | planned | — |
| `PUT /api/v1/video/expert/lessons/{code}/versions/{versionId}/review-request` | `submitVideoForReview` | planned | — |
| `DELETE /api/v1/video/expert/lessons/{code}/versions/{versionId}/review-request` | `withdrawVideoReview` | planned | — |
| `GET /api/v1/video/manager/review-requests` | `listVideoReviewQueue` | planned | — |
| `GET /api/v1/video/manager/review-requests/{versionId}` | `reviewDetailsVideo` | planned | — |
| `PUT /api/v1/video/manager/review-requests/{versionId}/approval` | `approveVideoVersion` | planned | — |
| `PUT /api/v1/video/manager/review-requests/{versionId}/changes-request` | `returnVideoForChanges` | planned | — |
| `PUT /api/v1/video/manager/versions/{versionId}/hidden` | `hideVideoVersion` | planned | — |
| `GET /api/v1/video/expert/versions/{versionId}/review-history` | `getExpertVideoReviewHistory` | planned | — |
| `GET /api/v1/video/manager/versions/{versionId}/review-history` | `getManagerVideoReviewHistory` | planned | — |
| `GET /api/v1/video/lessons` | `getPublishedShadowing` | implemented | `ShadowingController.java` |
| `GET /api/v1/video/lessons/{code}` | `getVideoLesson` | planned | — |
| `POST /api/v1/video/lessons/{code}/sessions` | `startVideoSession` | planned | — |
| `GET /api/v1/video/sessions/{sessionId}/playback` | `getVideoPlayback` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/position` | `saveVideoPosition` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/listening` | `recordVideoListening` | planned | — |
| `POST /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/recordings` | `uploadShadowingRecording` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/shadowing` | `saveShadowingResult` | planned | — |
| `GET /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/dictation` | `openVideoDictation` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/dictation` | `submitVideoDictation` | planned | — |
| `PUT /api/v1/video/me/bookmarks/{segmentCode}` | `bookmarkVideoSegment` | planned | — |
| `DELETE /api/v1/video/me/bookmarks/{segmentCode}` | `removeVideoBookmark` | planned | — |
| `GET /api/v1/video/me/bookmarks` | `listVideoBookmarks` | planned | — |
| `GET /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/note` | `getVideoNote` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/segments/{segmentCode}/note` | `saveVideoNote` | planned | — |
| `GET /api/v1/video/sessions/{sessionId}` | `getVideoSession` | planned | — |
| `PUT /api/v1/video/sessions/{sessionId}/submission` | `submitVideoSession` | planned | — |
| `GET /api/v1/video/sessions` | `listVideoProgress` | planned | — |
| `GET /api/v1/video/sessions/{sessionId}/recordings` | `listPastVideoRecordings` | planned | — |
| `GET /api/v1/video/manager/reports` | `listVideoReport` | planned | — |
| `GET /api/v1/video/manager/reports/export` | `exportVideoReport` | planned | — |

### topik · 52 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/topik/tests/management` | `getManagementTopik` | implemented | `TopikTestController.java` |
| `PUT /api/v1/topik/tests/management/{id}` | `putManageTopik` | implemented | `TopikTestController.java` |
| `POST /api/v1/topik/tests/{id}/result` | `gradeTopikTestResource` | implemented | `TopikTestController.java` |
| `GET /api/v1/topik/expert/questions` | `listExpertTopikQuestion` | planned | — |
| `POST /api/v1/topik/expert/questions` | `createTopikQuestion` | planned | — |
| `GET /api/v1/topik/expert/questions/{code}` | `getExpertTopikQuestion` | planned | — |
| `PUT /api/v1/topik/expert/questions/{code}` | `updateTopikQuestion` | planned | — |
| `DELETE /api/v1/topik/expert/questions/{code}` | `deleteTopikQuestionDraft` | planned | — |
| `GET /api/v1/topik/expert/tests` | `listExpertTopikTest` | planned | — |
| `POST /api/v1/topik/expert/tests` | `createTopikTest` | planned | — |
| `GET /api/v1/topik/expert/tests/{code}` | `getExpertTopikTest` | planned | — |
| `PUT /api/v1/topik/expert/tests/{code}` | `updateTopikTest` | planned | — |
| `DELETE /api/v1/topik/expert/tests/{code}` | `deleteTopikTestDraft` | planned | — |
| `GET /api/v1/topik/expert/practice-sets` | `listExpertTopikPracticeSet` | planned | — |
| `POST /api/v1/topik/expert/practice-sets` | `createTopikPracticeSet` | planned | — |
| `GET /api/v1/topik/expert/practice-sets/{code}` | `getExpertTopikPracticeSet` | planned | — |
| `PUT /api/v1/topik/expert/practice-sets/{code}` | `updateTopikPracticeSet` | planned | — |
| `DELETE /api/v1/topik/expert/practice-sets/{code}` | `deleteTopikPracticeSetDraft` | planned | — |
| `GET /api/v1/topik/expert/question-imports/template` | `downloadTopikImportTemplate` | planned | — |
| `POST /api/v1/topik/expert/question-imports` | `previewTopikImport` | planned | — |
| `PUT /api/v1/topik/expert/question-imports/{importId}/confirmation` | `confirmTopikImport` | planned | — |
| `PUT /api/v1/topik/expert/questions/{code}/audio` | `attachTopikAudio` | planned | — |
| `GET /api/v1/topik/expert/questions/{code}/audio` | `previewTopikAudio` | planned | — |
| `POST /api/v1/topik/expert/tests/{code}/versions/{versionId}/trial` | `runTopikTrial` | planned | — |
| `GET /api/v1/topik/expert/tests/{code}/versions/{versionId}/preview` | `previewTopik` | planned | — |
| `PUT /api/v1/topik/expert/tests/{code}/versions/{versionId}/review-request` | `submitTopikForReview` | planned | — |
| `DELETE /api/v1/topik/expert/tests/{code}/versions/{versionId}/review-request` | `withdrawTopikReview` | planned | — |
| `GET /api/v1/topik/manager/review-requests` | `listTopikReviewQueue` | planned | — |
| `GET /api/v1/topik/manager/review-requests/{versionId}` | `reviewDetailsTopik` | planned | — |
| `PUT /api/v1/topik/manager/review-requests/{versionId}/approval` | `approveTopikVersion` | planned | — |
| `PUT /api/v1/topik/manager/review-requests/{versionId}/changes-request` | `returnTopikForChanges` | planned | — |
| `PUT /api/v1/topik/manager/versions/{versionId}/hidden` | `hideTopikVersion` | planned | — |
| `GET /api/v1/topik/expert/versions/{versionId}/review-history` | `getExpertTopikReviewHistory` | planned | — |
| `GET /api/v1/topik/manager/versions/{versionId}/review-history` | `getManagerTopikReviewHistory` | planned | — |
| `GET /api/v1/topik/tests` | `getPublishedTopik` | implemented | `TopikTestController.java` |
| `GET /api/v1/topik/tests/{code}` | `getTopikTest` | planned | — |
| `POST /api/v1/topik/tests/{code}/attempts` | `startTopikAttempt` | planned | — |
| `GET /api/v1/topik/attempts/{attemptId}/sections/{sectionCode}` | `getTopikSection` | planned | — |
| `PUT /api/v1/topik/attempts/{attemptId}/sections/{sectionCode}/answers` | `saveTopikSectionAnswers` | planned | — |
| `GET /api/v1/topik/attempts/{attemptId}/review` | `reviewTopikAnswers` | planned | — |
| `PUT /api/v1/topik/attempts/{attemptId}/flags` | `saveTopikQuestionFlags` | planned | — |
| `PUT /api/v1/topik/attempts/{attemptId}/submission` | `submitTopikAttempt` | planned | — |
| `GET /api/v1/topik/attempts/{attemptId}/result` | `getTopikResult` | planned | — |
| `GET /api/v1/topik/attempts/{attemptId}/explanations` | `getTopikExplanations` | planned | — |
| `POST /api/v1/topik/practice-attempts` | `startTopikPractice` | planned | — |
| `PUT /api/v1/topik/practice-attempts/{attemptId}/answers` | `saveTopikPracticeAnswers` | planned | — |
| `PUT /api/v1/topik/practice-attempts/{attemptId}/submission` | `submitTopikPractice` | planned | — |
| `GET /api/v1/topik/practice-attempts/{attemptId}/result` | `getTopikPracticeResult` | planned | — |
| `GET /api/v1/topik/attempts` | `listTopikHistory` | planned | — |
| `GET /api/v1/topik/attempt-comparisons` | `compareTopikAttempts` | planned | — |
| `GET /api/v1/topik/manager/reports` | `listTopikReport` | planned | — |
| `GET /api/v1/topik/manager/reports/export` | `exportTopikReport` | planned | — |

### learning-catalog · 9 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/learning-catalog/admin/manager-grants` | `getCatalogManagerGrants` | implemented | `ModuleGrantController.java` |
| `PUT /api/v1/learning-catalog/admin/manager-grants` | `putCatalogManagerGrants` | implemented | `ModuleGrantController.java` |
| `GET /api/v1/learning-catalog/session` | `getLearningCatalogSession` | implemented | `LearningContentController.java` |
| `POST /api/v1/learning-catalog/login` | `loginLearningCatalog` | implemented | `Spring Security` |
| `POST /api/v1/learning-catalog/logout` | `logoutLearningCatalog` | implemented | `Spring Security` |
| `GET /api/v1/learning-catalog/published/{kind}` | `listPublishedLearningCatalog` | implemented | `LearningContentController.java` |
| `GET /api/v1/learning-catalog/staff/{kind}` | `readStaffLearningCatalog` | implemented | `LearningContentController.java` |
| `PUT /api/v1/learning-catalog/staff/{kind}/{id}` | `mutateStaffLearningCatalog` | implemented | `LearningContentController.java` |
| `POST /api/v1/learning-catalog/published/topik/{id}/result` | `gradePublishedLearningTopik` | implemented | `LearningContentController.java` |

### writing · 58 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/writing/recognition/config` | `getRecognitionConfig` | implemented | `RecognitionController.java` |
| `POST /api/v1/writing/recognition/sessions` | `startRecognitionSession` | implemented | `RecognitionController.java` |
| `GET /api/v1/writing/recognition/sessions/{sessionId}` | `getRecognitionSession` | implemented | `RecognitionController.java` |
| `PUT /api/v1/writing/recognition/sessions/{sessionId}/submission` | `submitRecognitionSession` | implemented | `RecognitionController.java` |
| `GET /api/v1/writing/recognition/sessions/{sessionId}/result` | `getRecognitionOutcome` | implemented | `RecognitionController.java` |
| `GET /api/v1/writing/expert/lessons` | `listExpertWritingLesson` | planned | — |
| `POST /api/v1/writing/expert/lessons` | `createWritingLesson` | planned | — |
| `GET /api/v1/writing/expert/lessons/{code}` | `getExpertWritingLesson` | planned | — |
| `PUT /api/v1/writing/expert/lessons/{code}` | `updateWritingLesson` | planned | — |
| `DELETE /api/v1/writing/expert/lessons/{code}` | `deleteWritingLessonDraft` | planned | — |
| `GET /api/v1/writing/expert/hangul` | `listExpertHangulItem` | planned | — |
| `POST /api/v1/writing/expert/hangul` | `createHangulItem` | planned | — |
| `GET /api/v1/writing/expert/hangul/{code}` | `getExpertHangulItem` | planned | — |
| `PUT /api/v1/writing/expert/hangul/{code}` | `updateHangulItem` | planned | — |
| `DELETE /api/v1/writing/expert/hangul/{code}` | `deleteHangulItemDraft` | planned | — |
| `GET /api/v1/writing/expert/vocabulary-decks` | `listExpertVocabularyDeck` | planned | — |
| `POST /api/v1/writing/expert/vocabulary-decks` | `createVocabularyDeck` | planned | — |
| `GET /api/v1/writing/expert/vocabulary-decks/{code}` | `getExpertVocabularyDeck` | planned | — |
| `PUT /api/v1/writing/expert/vocabulary-decks/{code}` | `updateVocabularyDeck` | planned | — |
| `DELETE /api/v1/writing/expert/vocabulary-decks/{code}` | `deleteVocabularyDeckDraft` | planned | — |
| `GET /api/v1/writing/expert/review-policies` | `listExpertReviewPolicy` | planned | — |
| `POST /api/v1/writing/expert/review-policies` | `createReviewPolicy` | planned | — |
| `GET /api/v1/writing/expert/review-policies/{code}` | `getExpertReviewPolicy` | planned | — |
| `PUT /api/v1/writing/expert/review-policies/{code}` | `updateReviewPolicy` | planned | — |
| `DELETE /api/v1/writing/expert/review-policies/{code}` | `deleteReviewPolicyDraft` | planned | — |
| `PUT /api/v1/writing/expert/hangul/{code}/audio` | `attachWritingHangulAudio` | planned | — |
| `GET /api/v1/writing/expert/hangul/{code}/audio` | `getWritingHangulAudio` | planned | — |
| `PUT /api/v1/writing/expert/vocabulary-decks/{code}/words/{wordCode}/audio` | `attachWritingWordAudio` | planned | — |
| `GET /api/v1/writing/expert/vocabulary-decks/{code}/words/{wordCode}/audio` | `getWritingWordAudio` | planned | — |
| `POST /api/v1/writing/expert/lessons/{code}/versions/{versionId}/trial` | `runWritingTrial` | planned | — |
| `GET /api/v1/writing/expert/lessons/{code}/versions/{versionId}/preview` | `previewWriting` | planned | — |
| `PUT /api/v1/writing/expert/lessons/{code}/versions/{versionId}/review-request` | `submitWritingForReview` | planned | — |
| `DELETE /api/v1/writing/expert/lessons/{code}/versions/{versionId}/review-request` | `withdrawWritingReview` | planned | — |
| `GET /api/v1/writing/manager/review-requests` | `listWritingReviewQueue` | planned | — |
| `GET /api/v1/writing/manager/review-requests/{versionId}` | `reviewDetailsWriting` | planned | — |
| `PUT /api/v1/writing/manager/review-requests/{versionId}/approval` | `approveWritingVersion` | planned | — |
| `PUT /api/v1/writing/manager/review-requests/{versionId}/changes-request` | `returnWritingForChanges` | planned | — |
| `PUT /api/v1/writing/manager/versions/{versionId}/hidden` | `hideWritingVersion` | planned | — |
| `GET /api/v1/writing/expert/versions/{versionId}/review-history` | `getExpertWritingReviewHistory` | planned | — |
| `GET /api/v1/writing/manager/versions/{versionId}/review-history` | `getManagerWritingReviewHistory` | planned | — |
| `GET /api/v1/writing/lessons` | `listWritingLessons` | planned | — |
| `GET /api/v1/writing/lessons/{code}` | `getWritingLesson` | planned | — |
| `GET /api/v1/writing/lessons/{code}/items/{itemCode}` | `getWritingLessonItem` | planned | — |
| `POST /api/v1/writing/lessons/{code}/attempts` | `startWritingAttempt` | planned | — |
| `PUT /api/v1/writing/attempts/{attemptId}/items/{itemCode}/stroke` | `submitWritingStroke` | planned | — |
| `PUT /api/v1/writing/attempts/{attemptId}/recognition` | `submitWritingRecognition` | planned | — |
| `PUT /api/v1/writing/attempts/{attemptId}/submission` | `closeWritingAttempt` | planned | — |
| `GET /api/v1/writing/attempts/{attemptId}/result` | `getWritingResult` | planned | — |
| `GET /api/v1/writing/attempts` | `listWritingHistory` | planned | — |
| `GET /api/v1/writing/review-items` | `listDueWritingItems` | planned | — |
| `POST /api/v1/writing/review-sessions` | `startWritingReview` | planned | — |
| `PUT /api/v1/writing/review-sessions/{attemptId}/submission` | `finishWritingReview` | planned | — |
| `GET /api/v1/writing/me/goal` | `getWritingGoal` | planned | — |
| `PUT /api/v1/writing/me/goal` | `saveWritingGoal` | planned | — |
| `GET /api/v1/writing/me/garden` | `getWritingGarden` | planned | — |
| `GET /api/v1/writing/manager/reports` | `listWritingReport` | planned | — |
| `GET /api/v1/writing/manager/reports/export` | `exportWritingReport` | planned | — |
| `GET /api/v1/writing/attempts/{attemptId}` | `getWritingAttemptForResume` | planned | — |

### reading · 54 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/reading/grammar-topics` | `listPublicGrammarTopics` | implemented | `GrammarController.java` |
| `GET /api/v1/reading/grammar-topics/{code}` | `getPublicGrammarTopic` | implemented | `GrammarController.java` |
| `GET /api/v1/reading/me/grammar-summary` | `getGrammarSummary` | implemented | `GrammarController.java` |
| `PUT /api/v1/reading/me/grammar-topics/{code}/state` | `setGrammarLearningState` | implemented | `GrammarController.java` |
| `GET /api/v1/reading/expert/lessons` | `listExpertReadingLesson` | planned | — |
| `POST /api/v1/reading/expert/lessons` | `createReadingLesson` | planned | — |
| `GET /api/v1/reading/expert/lessons/{code}` | `getExpertReadingLesson` | planned | — |
| `PUT /api/v1/reading/expert/lessons/{code}` | `updateReadingLesson` | planned | — |
| `DELETE /api/v1/reading/expert/lessons/{code}` | `deleteReadingLessonDraft` | planned | — |
| `GET /api/v1/reading/expert/grammar-topics` | `listExpertGrammarTopic` | planned | — |
| `POST /api/v1/reading/expert/grammar-topics` | `createGrammarTopic` | planned | — |
| `GET /api/v1/reading/expert/grammar-topics/{code}` | `getExpertGrammarTopic` | planned | — |
| `PUT /api/v1/reading/expert/grammar-topics/{code}` | `updateGrammarTopic` | planned | — |
| `DELETE /api/v1/reading/expert/grammar-topics/{code}` | `deleteGrammarTopicDraft` | planned | — |
| `GET /api/v1/reading/expert/exercises` | `listExpertReadingExercise` | planned | — |
| `POST /api/v1/reading/expert/exercises` | `createReadingExercise` | planned | — |
| `GET /api/v1/reading/expert/exercises/{code}` | `getExpertReadingExercise` | planned | — |
| `PUT /api/v1/reading/expert/exercises/{code}` | `updateReadingExercise` | planned | — |
| `DELETE /api/v1/reading/expert/exercises/{code}` | `deleteReadingExerciseDraft` | planned | — |
| `PUT /api/v1/reading/expert/lessons/{code}/asset` | `attachReadingAsset` | planned | — |
| `GET /api/v1/reading/expert/lessons/{code}/asset` | `getReadingAsset` | planned | — |
| `PUT /api/v1/reading/expert/lessons/{code}/grammar-links` | `saveReadingGrammarLinks` | planned | — |
| `GET /api/v1/reading/expert/lessons/{code}/grammar-links` | `listReadingGrammarLinks` | planned | — |
| `POST /api/v1/reading/expert/lessons/{code}/versions/{versionId}/trial` | `runReadingTrial` | planned | — |
| `GET /api/v1/reading/expert/lessons/{code}/versions/{versionId}/preview` | `previewReading` | planned | — |
| `PUT /api/v1/reading/expert/lessons/{code}/versions/{versionId}/review-request` | `submitReadingForReview` | planned | — |
| `DELETE /api/v1/reading/expert/lessons/{code}/versions/{versionId}/review-request` | `withdrawReadingReview` | planned | — |
| `GET /api/v1/reading/manager/review-requests` | `listReadingReviewQueue` | planned | — |
| `GET /api/v1/reading/manager/review-requests/{versionId}` | `reviewDetailsReading` | planned | — |
| `PUT /api/v1/reading/manager/review-requests/{versionId}/approval` | `approveReadingVersion` | planned | — |
| `PUT /api/v1/reading/manager/review-requests/{versionId}/changes-request` | `returnReadingForChanges` | planned | — |
| `PUT /api/v1/reading/manager/versions/{versionId}/hidden` | `hideReadingVersion` | planned | — |
| `GET /api/v1/reading/expert/versions/{versionId}/review-history` | `getExpertReadingReviewHistory` | planned | — |
| `GET /api/v1/reading/manager/versions/{versionId}/review-history` | `getManagerReadingReviewHistory` | planned | — |
| `GET /api/v1/reading/lessons` | `listReadingLessons` | planned | — |
| `GET /api/v1/reading/lessons/{code}` | `getReadingLesson` | planned | — |
| `GET /api/v1/reading/lessons/{code}/annotations/{annotationCode}` | `readContextAnnotation` | planned | — |
| `GET /api/v1/reading/lessons/{code}/grammar/{topicCode}` | `getRelatedGrammar` | planned | — |
| `POST /api/v1/reading/lessons/{code}/attempts` | `startReadingExercise` | planned | — |
| `PUT /api/v1/reading/attempts/{attemptId}/submission` | `submitReadingExercise` | planned | — |
| `GET /api/v1/reading/attempts/{attemptId}/result` | `getReadingExerciseResult` | planned | — |
| `GET /api/v1/reading/lessons/{code}/notes` | `listReadingNotes` | planned | — |
| `POST /api/v1/reading/lessons/{code}/notes` | `createReadingNote` | planned | — |
| `GET /api/v1/reading/lessons/{code}/notes/{noteId}` | `getReadingNote` | planned | — |
| `PUT /api/v1/reading/lessons/{code}/notes/{noteId}` | `updateReadingNote` | planned | — |
| `DELETE /api/v1/reading/lessons/{code}/notes/{noteId}` | `deleteReadingNote` | planned | — |
| `PUT /api/v1/reading/me/review-items/{code}` | `scheduleGrammarReview` | planned | — |
| `GET /api/v1/reading/me/review-items` | `listGrammarReviews` | planned | — |
| `POST /api/v1/reading/review-sessions` | `startGrammarReview` | planned | — |
| `PUT /api/v1/reading/review-sessions/{attemptId}/submission` | `finishGrammarReview` | planned | — |
| `GET /api/v1/reading/lessons/{code}/progress` | `getReadingProgress` | planned | — |
| `GET /api/v1/reading/attempts` | `listReadingHistory` | planned | — |
| `GET /api/v1/reading/manager/reports` | `listReadingReport` | planned | — |
| `GET /api/v1/reading/manager/reports/export` | `exportReadingReport` | planned | — |

### pronunciation · 7 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/pronunciation/stages` | `listPronunciationStages` | implemented | `PronunciationController.java` |
| `GET /api/v1/pronunciation/sounds` | `listPronunciationSounds` | implemented | `PronunciationController.java` |
| `GET /api/v1/pronunciation/stages/{code}/lessons` | `listPronunciationLessons` | implemented | `PronunciationController.java` |
| `GET /api/v1/pronunciation/lessons/{code}` | `getPronunciationLesson` | implemented | `PronunciationController.java` |
| `POST /api/v1/pronunciation/sessions` | `startPronunciationSession` | implemented | `PronunciationController.java` |
| `GET /api/v1/pronunciation/sessions/{sessionId}` | `getPronunciationSession` | implemented | `PronunciationController.java` |
| `PUT /api/v1/pronunciation/sessions/{sessionId}/submission` | `completePronunciationSession` | implemented | `PronunciationController.java` |

### study-room · 2 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/study-room/collections` | `listStudyRoomCollections` | implemented | `StudyRoomController.java` |
| `GET /api/v1/study-room/collections/{code}/lessons` | `listStudyRoomLessons` | implemented | `StudyRoomController.java` |

### journal · 7 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/journal/me/postcards` | `listMyPostcards` | implemented | `JournalController.java` |
| `GET /api/v1/journal/me/stickers` | `listMyStickers` | implemented | `JournalController.java` |
| `GET /api/v1/journal/me/entries` | `listMyJournalEntries` | implemented | `JournalController.java` |
| `POST /api/v1/journal/me/entries` | `createMyJournalEntry` | implemented | `JournalController.java` |
| `GET /api/v1/journal/me/entries/{entryId}` | `getMyJournalEntry` | implemented | `JournalController.java` |
| `PUT /api/v1/journal/me/entries/{entryId}` | `updateMyJournalEntry` | implemented | `JournalController.java` |
| `DELETE /api/v1/journal/me/entries/{entryId}` | `deleteMyJournalEntry` | implemented | `JournalController.java` |

### achievements · 3 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/achievements/me/summary` | `getMyAchievementSummary` | implemented | `AchievementsController.java` |
| `GET /api/v1/achievements/me/journey` | `getMyJourney` | implemented | `AchievementsController.java` |
| `GET /api/v1/achievements/me/badges` | `listMyAchievementBadges` | implemented | `AchievementsController.java` |

### health · 1 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/health` | `getHealth` | implemented | `HealthController.java` |

### auth · 5 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `POST /api/v1/auth/register` | `registerAccount` | planned | `AuthController.java` |
| `POST /api/v1/auth/login` | `login` | planned | `AuthController.java` |
| `DELETE /api/v1/auth/session` | `logout` | planned | `AuthController.java` |
| `POST /api/v1/auth/password-recovery` | `requestPasswordRecovery` | planned | — |
| `POST /api/v1/auth/password-reset` | `resetPassword` | planned | — |

### me · 4 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/me` | `getMyProfile` | planned | `AccountController.java` |
| `PATCH /api/v1/me` | `updateMyProfile` | planned | `AccountController.java` |
| `GET /api/v1/me/preferences` | `getPreferences` | planned | `AccountController.java` |
| `PUT /api/v1/me/preferences` | `savePreferences` | planned | `AccountController.java` |

### admin · 5 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/admin/accounts` | `listAccounts` | planned | — |
| `GET /api/v1/admin/accounts/{userId}` | `getAccount` | planned | — |
| `PUT /api/v1/admin/accounts/{userId}/lock` | `lockAccount` | planned | — |
| `DELETE /api/v1/admin/accounts/{userId}/lock` | `unlockAccount` | planned | — |
| `PUT /api/v1/admin/accounts/{userId}/module-grants` | `replaceModuleGrants` | planned | — |

### catalog · 2 thao tác

| Method và đường dẫn | Operation ID | OpenAPI | Handler |
| --- | --- | --- | --- |
| `GET /api/v1/catalog/hangul` | `listHangulCatalog` | planned | — |
| `GET /api/v1/catalog/hangul/{code}/strokes` | `getHangulStrokeTemplate` | planned | — |

## 8. Điểm cần kiểm tra khi chạy thực tế

- Xác thực Learner, Manager và Admin, rồi xác nhận hành vi 401/403 ở các tuyến tương ứng.
- Chạy bốn luồng từ điểm vào đến Tiến độ. Đối chiếu riêng tiến độ cục bộ với Hành trình API.
- Với ba danh mục quản lý, kiểm tra lưu nháp giữ bản công bố cũ và nội dung thay đổi sau khi công bố.
- API hồ sơ hiện trả `displayName`, `role` và ID số. Schema `Account` trong OpenAPI mô tả `name`, `roles` và ID chuỗi. API tùy chọn cũng đọc và ghi theo cách của AccountService. Cần đối chiếu payload trực tiếp trước khi tích hợp client khác.
- Tài liệu này kiểm tra mã nguồn và cấu hình. Chưa chạy kiểm thử đầu cuối trong lần lập tài liệu.

Nguồn đối chiếu nội bộ: [Router](../src/routes/AppRoutes.jsx), [Menu](../src/shared/components/Shell.jsx), [Điểm vào mô-đun](../src/features/learning/modules.js), [OpenAPI](../../SWP_BL5_G3_BE/docs/api/openapi.json), [Ánh xạ mã UC và API](../../SWP_BL5_G3_BE/docs/api/README.md).
