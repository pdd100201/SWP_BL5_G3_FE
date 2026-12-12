> Đặc tả lịch sử của nền tảng ban đầu. Bản base hiện hành đã tích hợp upstream ngày 12/12/2026; xem `docs/feature-based-architecture.md`, `docs/use-case-decisions.md` và README cho quyền/đường dẫn hiện tại.

# Frontend foundation · Dami Korean

## Phạm vi và mục tiêu

Chuyển thiết kế `mockup-4-luong-moi-figma.html` thành base React/Vite theo cấu trúc feature của repo. Bản này cung cấp layout responsive, UI dùng chung, trang học của bốn mô-đun, khu Expert/Manager và API client. Không tuyên bố đã hoàn thành toàn bộ 85 màn hoặc 84 use case của sản phẩm.

## Tác nhân và dữ liệu

Learner sử dụng thư viện và các hoạt động học. Expert soạn/gửi bản nháp. Manager duyệt hoặc trả sửa. Admin có trang danh sách tài khoản mẫu. Bộ chọn vai trò chỉ có trong chế độ phát triển và là công cụ demo, không phải phân quyền thật.

Mỗi mô-đun có dữ liệu mẫu, kết quả và nội dung độc lập. Dữ liệu demo chỉ lưu trong phiên trình duyệt bằng key theo mô-đun; không lưu mật khẩu hay token trong storage. Các trạng thái nội dung: Draft, Pending Review, Changes Requested, Published. Bản gửi duyệt không được sửa; người biên soạn không được tự duyệt.

## Yêu cầu

- FR-01: WHEN người dùng mở ứng dụng, frontend SHALL hiển thị giao diện Dami với nền giấy ấm, sidebar, header và các lối vào bốn mô-đun.
- FR-02: WHEN chuyển route hoặc tải lại URL, frontend SHALL hiển thị đúng màn; route không hợp lệ SHALL có trang không tìm thấy.
- FR-03: WHILE ở chế độ phát triển, frontend SHALL hiển thị rõ dữ liệu mẫu và cho đổi vai trò demo. Bản production SHALL không hiển thị bộ đổi vai trò hoặc cấp quyền Expert/Manager dựa vào storage.
- FR-04: WHEN truy cập route không đủ vai trò, frontend SHALL hiển thị trạng thái không có quyền; backend vẫn là nơi bắt buộc thực thi phân quyền thật.
- FR-05: WHEN học viết, đọc hoặc video, frontend SHALL cho thực hiện tương tác mẫu, lưu tiến độ và xem kết quả tương ứng, phân biệt hoàn thành với tạm dừng.
- FR-06: WHEN nộp đề hoặc hết giờ, frontend SHALL chốt lượt mẫu một lần và hiển thị điểm nghe/đọc cùng câu trả lời đã ghi.
- FR-07: WHEN Expert gửi nội dung, frontend SHALL chuyển bản mẫu sang Pending Review. WHEN Manager trả lại, frontend SHALL yêu cầu lý do. WHEN Manager duyệt, frontend SHALL công bố đúng bản đã gửi.
- FR-08: WHEN API lỗi hoặc đang tải, màn gọi API SHALL hiển thị trạng thái tương ứng, không coi dữ liệu mẫu là kết quả máy chủ.
- FR-09: WHEN dùng bàn phím hoặc màn hình hẹp, frontend SHALL duy trì focus rõ, nhãn trường và điều hướng có thể sử dụng; mục tiêu nút tối thiểu 44px.
- FR-10: Frontend SHALL tái sử dụng React, CSS thuần, fetch và dependency hiện có; không thêm framework UI hoặc thư viện quản lý state.

## API và giới hạn tích hợp

Giữ `GET /api/health` đang có. Màn tài khoản hiển thị trạng thái kết nối và chỗ dành cho tích hợp đăng nhập. Hợp đồng hiện chỉ có LEARNER/AUTHOR/ADMIN, chưa có EXPERT/MANAGER theo mô-đun. Khu Expert/Manager chỉ chạy với vai trò demo trong dev cho đến khi backend/hợp đồng được cập nhật ở công việc riêng. Không sửa backend trong phạm vi base FE.

## Xử lý lỗi

API kiểm tra kết nối trả lỗi: hiển thị thông báo có thể thử lại. Network lỗi: cho thử lại. Lưu sessionStorage thất bại: báo người dùng, không khẳng định lưu bền vững. Không có lượt làm: hiện trạng thái trống và đường về thư viện. Chọn thiếu đáp án: vẫn có thể nộp, câu trống tính sai. Dừng khi chưa đủ hoạt động: lưu tiến độ chưa hoàn thành. Không hỗ trợ giọng đọc trên thiết bị: thông báo thay vì giả phát thành công.

## Nghiệm thu

- AC-07: Given trang học, When chọn Đăng nhập hoặc Đăng ký trên đầu trang, Then mở đúng biểu mẫu xem trước. Khi API xác thực chưa được triển khai, biểu mẫu không nhận hoặc gửi thông tin.

- AC-01 (FR-01/02): Given app chạy, When mở trang chủ và bốn thư viện, Then layout và nội dung đúng mô-đun; reload URL không mất route.
- AC-02 (FR-03/04): Given dev demo, When đổi Expert/Manager và vào khu quản lý, Then hành động theo vai trò; production build không cấp vai trò demo.
- AC-03 (FR-07): Given Draft, When Expert gửi rồi Manager trả thiếu lý do, Then bị chặn; có lý do thì Changes Requested; sửa/gửi lại/duyệt thành Published. Kiểm tra state transition bằng test thuần.
- AC-04 (FR-06): Given lượt đề đã trả lời, When nộp và timeout cùng chốt, Then kết quả không bị chốt lần hai. Test hàm chấm và guard trạng thái.
- AC-05 (FR-08): Given backend không sẵn sàng, When kiểm tra kết nối, Then có lỗi đọc hiểu được và không có phiên giả.
- AC-06 (FR-09): Given viewport mobile và bàn phím, When mở menu, chọn bài và nhập form, Then không tràn toàn trang; có focus và nhãn.

Kiểm tra bằng `npm run build`, `npm run lint`, `npm test` và kiểm tra trình duyệt các màn đại diện.

## Thư viện tài liệu tiếng Hàn

- FR-11: WHEN người dùng chọn Thư viện hoặc mở `#/library`, frontend SHALL hiển thị danh mục tài liệu và bài học Dami. Mỗi thẻ có chủ đề, tên, mô tả và liên kết tới màn học tương ứng.
- FR-12: WHEN người dùng nhập từ khóa, frontend SHALL lọc theo tên, mô tả hoặc chủ đề, hỗ trợ tìm tiếng Việt có dấu và không dấu. IF không có kết quả, frontend SHALL hiển thị thông báo.
- AC-08 (FR-11): Given trang học, When chọn Thư viện, Then menu đánh dấu trang hiện tại, lưới co theo màn hình và các thẻ mở đúng màn tương ứng.
- AC-09 (FR-12): Given danh mục, When tìm `mot ngay`, Then thấy thẻ “Một ngày ở thư viện”. Khi tìm từ khóa không tồn tại, thông báo không có kết quả xuất hiện. Xóa từ khóa khôi phục danh mục.

Danh mục sử dụng các màn học có sẵn trong frontend. Việc quản lý và đồng bộ tài liệu từ máy chủ nằm ngoài phạm vi màn này.

## Kênh & Podcast

- FR-13 — WHEN người dùng mở `#/podcasts`, frontend SHALL hiển thị danh mục mẫu với tên kênh, nội dung, nền tảng và liên kết gốc.
- FR-14 — WHEN người dùng tìm kiếm hoặc đổi thứ tự, frontend SHALL lọc theo nội dung bằng từ khóa có dấu hoặc không dấu và sắp xếp theo lựa chọn. IF danh sách trống, frontend SHALL báo không có kết quả.
- FR-15 — WHEN người dùng chọn sao chép, frontend SHALL chép liên kết gốc và báo kết quả. IF trình duyệt từ chối, frontend SHALL hiển thị liên kết cho người dùng tự sao chép.
- AC-10 (FR-13/14) — Given danh mục, When tìm `giao vien` hoặc chọn tên kênh A–Z, Then danh sách hiển thị đúng tập hoặc đúng thứ tự. Kiểm tra qua `podcasts.test.js`.
- AC-11 (FR-15) — Given một thẻ, When bấm sao chép, Then liên kết được đưa vào clipboard hoặc hiển thị để sao chép thủ công. Kiểm tra qua trình duyệt.

Danh mục nằm trong frontend. Người dùng mở video hoặc podcast tại nền tảng phát hành. Việc đăng video và đồng bộ danh mục nằm ngoài phạm vi.

## Shadowing cộng đồng và video

- FR-16 — WHEN người dùng chọn bài mẫu từ Shadowing video hoặc Shadowing cộng đồng, frontend SHALL mở trình phát YouTube trong Dami và hiển thị các mốc luyện đã chọn từ video nguồn.
- FR-17 — WHEN người dùng chọn hoặc phát lại câu, trình phát SHALL tua tới mốc của câu. WHILE video chạy, frontend SHALL cập nhật mốc hiện tại theo thời gian trình phát và cho phép ẩn phiên âm hoặc bản dịch.
- FR-18 — IF trình phát nhúng gặp lỗi, frontend SHALL hiển thị liên kết gốc và liên kết tới từng mốc trên YouTube.
- FR-19 — WHEN người dùng tải lời luyện, frontend SHALL cung cấp tệp văn bản gồm mốc thời gian, Hangul, phiên âm và nghĩa. WHEN người dùng đánh dấu đã luyện xong, frontend SHALL ghi nhận qua tiến độ phiên có sẵn.
- AC-12 (FR-16/17) — Given bài mẫu, When bấm mốc 1:56, Then video tua tới phần chào hỏi thứ hai và danh sách đánh dấu đúng mốc. Kiểm tra mốc bằng `lesson.test.js` và thao tác phát trên trình duyệt.
- AC-13 (FR-18/19) — Given trang luyện, When nhúng thất bại hoặc người dùng tải lời luyện, Then liên kết theo mốc vẫn sử dụng được hoặc tệp văn bản được tải theo thao tác tương ứng.

Danh sách cộng đồng dùng bài mẫu cố định. Người dùng luyện nói theo video nguồn. Đăng bài và thu âm nằm ngoài phạm vi.

## Sách bản quyền

- FR-20 — WHEN người học mở `#/books`, frontend SHALL hiển thị danh mục sách tiếng Hàn với tên sách, đơn vị phát hành, nhà bán và liên kết đến trang sản phẩm.
- FR-21 — WHEN người học nhập từ khóa, frontend SHALL lọc theo tên sách, đơn vị phát hành hoặc nhà bán, hỗ trợ tiếng Việt có dấu và không dấu. IF không có kết quả, frontend SHALL hiển thị thông báo.
- AC-14 (FR-20/21) — Given danh mục, When tìm `so cap 1` hoặc `FAHASA`, Then danh sách chỉ hiện các thẻ phù hợp. Kiểm tra bằng `books.test.js`. Khi chọn liên kết, trang của nhà bán mở trong tab mới.

Danh mục mẫu dùng liên kết trực tiếp. Giá và giao dịch thuộc trang của nhà bán.

## Cài đặt Dami

- FR-22 — WHEN người học mở `#/settings`, frontend SHALL hiển thị tùy chọn hồ sơ, học tập, âm thanh, hiển thị và phiên bản ứng dụng. Hồ sơ lưu khi người học chọn Lưu hồ sơ. Các tùy chọn khác áp dụng khi thay đổi.
- FR-23 — WHEN thay đổi hồ sơ hoặc tùy chọn, frontend SHALL lưu vào trình duyệt và áp dụng vào trang học, luyện viết, TOPIK hoặc giao diện tương ứng. IF trình duyệt từ chối ghi, frontend SHALL báo thay đổi chỉ có hiệu lực khi ứng dụng mở.
- FR-24 — WHEN người học vẽ một nét trên bảng Hangul, frontend SHALL ghi nhận chữ hoặc mã mục đã luyện tối đa một lần theo ngày của thiết bị. Phản hồi âm thanh và rung phụ thuộc tùy chọn và hỗ trợ của thiết bị.
- FR-25 — WHEN người học chọn Xuất JSON, frontend SHALL tải cài đặt và tiến độ bài mẫu có trong ứng dụng.
- AC-15 (FR-22/23/25) — Given màn cài đặt, When người học lưu hồ sơ, đổi cỡ chữ, tải lại trang hoặc xuất dữ liệu, Then giao diện dùng giá trị đã lưu và xuất tệp JSON.
- AC-16 (FR-24) — Given một ngày luyện viết, When vẽ nhiều nét trên cùng một chữ hoặc sang ngày mới, Then chữ chỉ được tính một lần trong ngày và bộ đếm ngày mới bắt đầu lại. Kiểm tra bằng `settings.test.js`.

Cài đặt và hồ sơ lưu cục bộ. Đồng bộ hồ sơ, xuất dữ liệu máy chủ và xóa tài khoản nằm ngoài phạm vi.

## Blog

- FR-26 — WHEN người học mở `#/blog`, frontend SHALL hiển thị bài mẫu và đi tới nội dung đầy đủ qua liên kết Đọc tiếp. IF mã bài không tồn tại, frontend SHALL báo không tìm thấy và cho quay lại Blog.
- FR-27 — WHEN người học tìm sách hoặc chọn gợi ý từ Blog, frontend SHALL mở mục Sách bản quyền với từ khóa tương ứng.
- AC-17 (FR-26) — Given danh sách Blog, When chọn bài Hangul rồi tải lại URL, Then bài đầy đủ và liên kết luyện viết vẫn xuất hiện. Kiểm tra mã bài hợp lệ và mã không tồn tại.
- AC-18 (FR-27) — Given Blog, When chọn gợi ý Sách đọc cho người mới, Then mục Sách bản quyền hiển thị bộ lọc Easy Korean Reading và sách tương ứng.

Nội dung bài viết được lưu trong frontend. Soạn, duyệt và xuất bản bài viết qua máy chủ nằm ngoài phạm vi.

## Gia sư & Lớp học

- FR-28 — WHEN người học mở `#/tutors`, frontend SHALL hiển thị số liệu và danh mục hồ sơ mẫu, có thể xem nội dung và hình thức lớp.
- FR-29 — WHEN người học tìm kiếm hoặc chọn khu vực và chuyên môn, frontend SHALL giao các điều kiện lọc. IF không có kết quả, frontend SHALL báo trạng thái trống và cho xóa bộ lọc.
- FR-30 — WHEN người dùng lưu biểu mẫu gia sư với tên và giới thiệu hợp lệ, frontend SHALL lưu bản nháp trong phiên và cho mở lại từ biểu mẫu. IF trường bắt buộc trống hoặc chỉ có khoảng trắng, frontend SHALL báo lỗi.
- AC-19 (FR-28/29) — Given danh mục mẫu, When chọn Online và Giao tiếp rồi tìm `tieng han`, Then hiển thị hồ sơ Thảo Linh. Kiểm tra bằng `tutors.test.js`.
- AC-20 (FR-30) — Given biểu mẫu gia sư, When lưu rồi quay lại trong cùng phiên, Then biểu mẫu điền dữ liệu đã lưu. Khi nhập tên chỉ chứa khoảng trắng, biểu mẫu hiển thị lỗi.

Hồ sơ và lớp học là dữ liệu minh họa. Gửi hồ sơ, xác minh chứng chỉ, liên hệ gia sư và đặt lớp nằm ngoài phạm vi.

## Không gian quản lý theo vai trò

- FR-31 — WHEN chọn vai trò demo trong dev, frontend SHALL chuyển Student, Expert, Manager và Admin lần lượt tới `#/study`, `#/workspace`, `#/review` và `#/accounts` và hiển thị menu tương ứng. Vai trò demo được nhớ trong phiên.
- FR-32 — WHEN Admin thay đổi quyền một mô-đun mẫu, frontend SHALL cập nhật danh sách và kiểm tra quyền cả ở URL chi tiết. Bản production SHALL chặn các màn demo bất kể giá trị trong sessionStorage.
- FR-33 — WHEN Expert mở danh sách, frontend SHALL hiển thị nội dung các mô-đun được giao và cho xem trước khi gửi. WHEN Manager mở màn kiểm duyệt, frontend SHALL mặc định hiển thị bản chờ duyệt, có bộ lọc trạng thái. Sau khi duyệt, tiêu đề và nội dung đã duyệt SHALL xuất hiện trên thẻ bài tương ứng ở trang Student trong cùng phiên dev.
- AC-21 (FR-31/32) — Given dev demo, When đổi sang Manager hoặc Admin, Then mở màn tương ứng. Khi Admin thu hồi Hangul khỏi Expert, mô-đun biến mất khỏi danh sách Expert và URL chi tiết bị chặn. Kiểm tra quyền bằng `demoRoles.test.js`.
- AC-22 (FR-33) — Given Expert đã gửi một bài, When đổi sang Manager và duyệt, Then bài rời hàng chờ và nội dung đã duyệt xuất hiện trên trang Student. Kiểm tra chuyển trạng thái bằng `learningState.test.js`.

Các thao tác quản lý ở đây áp dụng cho tài khoản, nội dung và quyền mẫu trong phiên dev.

## Danh mục học liệu quản lý

- FR-34 — WHEN Manager có quyền mô-đun mở danh mục demo, frontend SHALL cho tạo bản nháp, chỉnh sửa, công bố và ngừng công bố chữ Hangul, video Shadowing hoặc bộ đề TOPIK. WHILE bản sửa chưa công bố, Student SHALL tiếp tục dùng phiên bản đã công bố.
- FR-35 — WHEN Admin mở tổng quan học liệu, frontend SHALL hiển thị số lượng, trạng thái và danh sách theo mô-đun. Quyền chỉnh sửa tài khoản theo luồng quản trị hiện có.
- FR-36 — WHEN Student mở màn luyện viết, Shadowing hoặc TOPIK, frontend SHALL dùng học liệu đã công bố. TOPIK SHALL lấy câu hỏi và đáp án của bộ đề đã chọn, có chế độ luyện và thi tính giờ.
- AC-23 (FR-34/36) — Given chữ đang công bố, When Manager lưu bản sửa rồi công bố, Then màn luyện viết chỉ nhận bản sửa sau khi công bố. Kiểm tra chuyển trạng thái qua `catalog.test.js`.
- AC-24 (FR-34/36) — Given một video hoặc đề mới, When mốc phụ đề lệch thứ tự hoặc đáp án vượt số lựa chọn, Then biểu mẫu báo lỗi. Khi dữ liệu hợp lệ được công bố, Student chọn được học liệu trong danh mục tương ứng.
- AC-25 (FR-34/35) — Given quyền Manager bị thu hồi, When mở đường dẫn quản lý của mô-đun đó, Then quyền truy cập bị chặn. Admin có thể xem danh mục và chỉnh quyền từ màn Tài khoản & phân quyền.

Danh mục demo lưu trong phiên. WHEN bật `VITE_LEARNING_CATALOG_API`, frontend SHALL dùng dữ liệu máy chủ, phiên đăng nhập và quyền mô-đun từ API danh mục. Student nộp đáp án TOPIK để máy chủ chấm và Manager thấy thông báo tải hoặc lỗi khi API không sẵn sàng. Admin lưu quyền học liệu qua API. Bản production chặn các route quản lý demo.

## Điều hướng thống nhất bốn luồng học

- FR-37 — WHEN người học mở mô-đun từ Trang chính, trang giới thiệu, menu hoặc Tiến độ, frontend SHALL dùng cùng điểm vào theo mô-đun. TOPIK và Shadowing SHALL mở danh mục để người học chọn nội dung đang công bố.
- FR-38 — WHEN người học đang ở một trong bốn luồng, frontend SHALL cung cấp liên kết giữa các mô-đun và Tiến độ. Đọc hiểu SHALL nối với Ngữ pháp, Hangul với Nhận diện và Shadowing với Phát âm.
- FR-39 — WHEN người học vẽ nét Hangul hoặc bắt đầu làm đề TOPIK, frontend SHALL ghi đang học. WHEN người học xác nhận đã luyện viết, kiểm tra bài đọc, nộp đề thành công hoặc đánh dấu video đã luyện xong, Tiến độ SHALL hiển thị trạng thái hoàn thành tương ứng trong phiên.
- AC-26 — Given trang học hoặc một đường dẫn bài cũ, When đi vào mỗi mô-đun, Then màn được mở theo bảng đường dẫn trong [use case và luồng màn hình](../../../docs/frontend-foundation.md).
- AC-27 — Given Student đã xác nhận luyện viết, When quay về Trang chính, Then gợi ý học tiếp trỏ tới mô-đun đầu tiên chưa hoàn thành.

## Ngoài phạm vi

Triển khai 85 màn hoàn chỉnh, xác thực/duyệt thật phía server, phân tích nét viết, chấm phát âm AI, phát video có bản quyền, nhập CSV/subtitle thực tế, gửi email và ghi dữ liệu production.
