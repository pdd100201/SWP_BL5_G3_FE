# Dami — Use case và luồng màn hình

Tài liệu này mô tả giao diện Dami hiện tại dựa trên các màn Student, Expert, Manager và Admin. Bốn luồng học chính lần lượt là **Luyện viết Hangul**, **Đọc hiểu & Ngữ pháp**, **Luyện thi TOPIK** và **Video Shadowing**. Các mã UC01–UC84 trong hợp đồng backend vẫn dùng để đối chiếu phạm vi nghiệp vụ.

## Điểm vào và chuyển màn

```mermaid
flowchart TD
    Landing["Trang giới thiệu"] --> Study["Trang chính Student"]
    Study --> Hangul["Luyện viết Hangul"]
    Study --> Reading["Đọc hiểu"]
    Study --> Topik["Danh mục đề TOPIK"]
    Study --> Video["Danh mục Shadowing"]
    Hangul --> Write["Chọn chữ, vẽ nét, xác nhận"]
    Reading --> Read["Đọc bài mẫu và kiểm tra đáp án"]
    Reading <--> Grammar["Tra ngữ pháp"]
    Topik --> Exam["Chọn đề, làm bài, xem kết quả"]
    Video --> Shadow["Chọn video, luyện câu, xác nhận"]
    Write --> Progress["Tiến độ phiên"]
    Read --> Progress
    Exam --> Progress
    Shadow --> Progress
    Progress --> Study
```

| Luồng | Điểm vào chung | Màn và hành động tiếp theo | Tiến độ |
| --- | --- | --- | --- |
| Luyện viết | `#/practise` | Chọn chữ → theo mẫu hoặc nhớ rồi viết → vẽ nét → xác nhận. Có đường tới `#/hangul`, `#/hangul/:code/writing` và `#/recognize`. URL cũ `#/learn/hangul` và `#/learn/hangul/practice` vẫn mở màn luyện viết. | Vẽ nét ghi nhận đang học và mục tiêu chữ trong ngày. Xác nhận ghi hoàn thành luồng. |
| Đọc hiểu | `#/learn/reading` | Mở bài → `#/learn/reading/practice` → đọc đoạn mẫu, mở bản dịch, kiểm tra đáp án. Có liên kết sang `#/grammar` để tra chủ điểm. | Kiểm tra một câu trả lời ghi nhận đã làm bài. Learner có phiên API có thể đánh dấu mức thuộc ngữ pháp riêng. |
| TOPIK | `#/learn/topik` | Chọn cấp độ, chế độ và bộ đề → `#/learn/topik/set/:id?mode=practice` hoặc `?mode=exam` → làm và nộp → xem điểm theo kỹ năng và đáp án. | Bắt đầu ghi đang học. Nộp thành công ghi hoàn thành. Chế độ đề API chấm ở backend. |
| Shadowing | `#/learn/shadowing` | Chọn video → `#/learn/shadowing/:id` → chọn mốc, phát lại và nhắc theo → đánh dấu đã luyện xong. Danh sách cộng đồng ở `#/community-shadowing`. Có lối sang `#/pronunciation`. | Chọn mốc ghi đang học. Đánh dấu xong ghi hoàn thành và giữ trạng thái riêng theo video trong phiên. |

Trang giới thiệu, Trang chính, menu, Tiến độ và nút **Xem màn Student** trong danh mục quản lý dùng cùng điểm vào. Thanh điều hướng của từng luồng nối bốn mô-đun với các màn bổ trợ. Nút học tiếp trên Trang chính ưu tiên mô-đun đầu tiên chưa hoàn thành.

## Use case thực thi

| ID | Tác nhân và điều kiện | Luồng chính và hậu điều kiện | Nhánh thay thế |
| --- | --- | --- | --- |
| UC-F01 | Khách hoặc người có tài khoản | Vào Trang chính → chọn một trong bốn luồng. Đăng nhập bằng tài khoản hợp lệ mở màn chính của vai trò. | Thao tác cần phiên hợp lệ yêu cầu đăng nhập. Demo dev có bộ chọn vai trò riêng. |
| UC-W01 | Student có chữ đã công bố | Chọn chữ → nghe mẫu nếu thiết bị hỗ trợ → vẽ nét → xác nhận. Cài đặt lưới, màu nét và gợi ý được áp dụng. | Danh mục trống có thông báo. Trước nét đầu tiên, nút xác nhận bị vô hiệu. |
| UC-W02 | Learner có phiên API | Mở Nhận diện → chọn cấu hình → làm câu hỏi → nộp và xem kết quả. | API lỗi hoặc phiên hết hạn có thông báo trạng thái. |
| UC-R01 | Student mở bài đọc mẫu | Đọc đoạn, xem dịch tùy chọn → chọn câu trả lời → kiểm tra. Tiến độ ghi đã làm bài. | Khi bỏ trống, nút kiểm tra bị vô hiệu. Khi trả lời sai, người học có thể thử lại. |
| UC-R02 | Learner có phiên API | Mở Ngữ pháp → lọc cấp độ, chủ điểm và trạng thái → xem ví dụ → đánh dấu đã thuộc. | Danh sách trống hoặc lỗi hiển thị trạng thái trên màn. |
| UC-T01 | Student có bộ đề đã công bố | Chọn cấp độ và chế độ → chọn đề → bắt đầu lượt → trả lời. | Luyện tập không đếm giờ. Chế độ thi có đồng hồ phía frontend. |
| UC-T02 | Student đã bắt đầu lượt | Nộp bài hoặc hết giờ → xem điểm nghe, đọc và đáp án. | Nếu đề thay đổi hoặc lỗi chấm, màn báo lỗi và cho thử lại hoặc bắt đầu lượt mới. |
| UC-V01 | Student có video đã công bố | Mở video → chọn mốc phụ đề → nghe và nhắc lại → xem phiên âm, bản dịch hoặc tải lời luyện. | Khi video nhúng lỗi, mở video gốc tại mốc tương ứng. |
| UC-V02 | Student đang luyện video | Chọn đánh dấu đã luyện xong → xem trạng thái ở Tiến độ → quay lại danh mục hoặc đổi luồng. | Có thể luyện lại video đã hoàn thành. |
| UC-C01 | Người học vào Tài nguyên & Cộng đồng | Mở Thư viện, Podcast, Sách, Blog hoặc Gia sư → lọc hay chọn mục → đi tới bài luyện hoặc đích được hiển thị. | Danh mục API có trạng thái tải và thử lại. Hồ sơ gia sư hiện minh họa và biểu mẫu chỉ lưu bản nháp trong phiên. |
| UC-C02 | Learner có phiên API | Mở Góc học, Nhật ký hoặc Hành trình để xem tài nguyên cá nhân. Nhật ký viết cho phép tạo, đọc, sửa và xóa mục theo phiên đăng nhập. | Mục tập hợp hoặc tiến độ ở đây phụ thuộc nguồn dữ liệu của từng màn. |
| UC-M01 | Manager được giao mô-đun | Vào `#/manage/catalog` → Hangul, TOPIK hoặc Shadowing → thêm hoặc sửa học liệu → lưu nháp → công bố → mở màn Student kiểm tra. | Có thể ngừng công bố. Tài khoản thiếu quyền bị chặn cả khi truy cập URL trực tiếp. Bản đang công bố vẫn hiện trong lúc sửa nháp. |
| UC-A01 | Admin đăng nhập thành công | Hệ thống mở `#/accounts` để sửa quyền Manager theo mô-đun. Admin có thể mở `#/admin/catalog` để xem danh mục. | Khi chưa có quyền mô-đun, Manager bị máy chủ từ chối truy cập danh mục đó. |
| UC-D01 | Expert hoặc Manager trong demo dev | Expert dùng `#/workspace` để xem trước và gửi bản mẫu. Manager dùng `#/review` để duyệt hoặc trả sửa kèm lý do. | Vai trò hoặc trạng thái sai chặn thao tác. Khi bật API, Manager dùng danh mục học liệu được cấp quyền. |

## Đối chiếu hợp đồng backend

| Phạm vi | Mã UC gốc | Phần hiện được nối qua màn |
| --- | --- | --- |
| Nền tảng | UC01–UC08 | Tài khoản, phiên đăng nhập và phân quyền học liệu. Cài đặt cá nhân và tiến độ tổng hợp phiên vẫn có dữ liệu cục bộ. |
| Writing | UC09–UC27 | Ngân hàng chữ, luyện vẽ theo mẫu hoặc theo trí nhớ, nhận diện và theo dõi mục tiêu. Xác nhận đã luyện khác với chấm nét tự động. |
| Reading | UC28–UC46 | Bài đọc mẫu trên frontend và chủ điểm ngữ pháp qua API. Biên tập và công bố bài đọc hiện có trong quy trình mẫu dev. |
| TOPIK | UC47–UC65 | Quản lý và chọn đề, làm bài, chấm và xem đáp án. Đồng hồ và lượt đang làm nằm trong trình duyệt. |
| Video | UC66–UC84 | Quản lý video và mốc, chọn bài, phát theo đoạn và tự xác nhận. Màn video dùng trình phát YouTube. |

Các mục trong OpenAPI có trạng thái `planned` vẫn là hợp đồng dự kiến. Tiến độ chung tại `#/progress` thuộc phiên trình duyệt. Hành trình lấy API riêng nên có thể hiển thị tập dữ liệu khác.

## Kiểm tra theo vai trò

Chạy `npm run dev` ở frontend. Đặt `VITE_LEARNING_CATALOG_API=false` trước khi chạy để thử bộ chọn vai trò demo. Chế độ mặc định dùng API. Khi thử với dữ liệu thật, chạy backend và xác thực bằng tài khoản tương ứng.

Trong phiên demo mới, chọn Manager để mở `#/review`. Hàng chờ có hai bài mẫu, bộ lọc yêu cầu chỉnh sửa và đã công bố có một bài mỗi mục. Manager có thể duyệt hoặc trả sửa bài đang chờ. Chọn Admin để mở `#/accounts` và thử cấp quyền cho các tài khoản mẫu. Danh mục học liệu có dữ liệu Hangul, Shadowing và TOPIK.

Khi bật API, đăng nhập bằng tài khoản Manager sẽ mở `#/manage/catalog` và hiển thị các danh mục đã được cấp quyền. Tài khoản Admin sẽ mở `#/accounts`. Tài khoản Student sẽ mở `#/study`.

1. Từ Trang chính, lần lượt mở bốn mô-đun bằng thẻ, thanh điều hướng và Tiến độ. Kiểm tra mỗi đường vào mở đúng màn.
2. Vẽ một nét Hangul, xác nhận hoàn thành rồi mở Tiến độ. Nút học tiếp ở Trang chính chuyển sang mô-đun chưa hoàn thành.
3. Làm bài đọc, chọn một đề TOPIK và hoàn tất một video. Đối chiếu ba trạng thái trên cùng màn Tiến độ.
4. Với Manager, lưu nháp rồi công bố một mục theo từng danh mục có quyền. Kiểm tra màn Student trước và sau công bố. Với Admin, thu hồi một quyền và thử mở lại đường dẫn quản lý tương ứng.
