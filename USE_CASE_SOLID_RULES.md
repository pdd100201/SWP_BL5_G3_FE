# Quy tắc frontend Dami theo Use Case và SOLID

## Phạm vi và tài liệu phải đọc

Áp dụng cho mọi thành viên và AI khi viết, sửa hoặc review code trong repo này.

1. Đọc file này và `AGENTS.md` trước khi sửa.
2. Đọc `.specify/memory/constitution.md`, feature spec liên quan và Use Case Description đã được nhóm chốt cho yêu cầu.
3. Đọc đường đi hiện tại trong code, nơi gọi, API, cấu hình và test bị ảnh hưởng.
4. Trong phần mô tả công việc hoặc PR, ghi mã MF, mã UC và nguồn đặc tả cụ thể. Ghi tên file và phiên bản nếu có. Dùng chính mã của nguồn đã chốt vì các tài liệu cũ có thể đánh số khác nhau.

Chỉ dẫn rõ ràng mới nhất của người dùng có thể cập nhật phạm vi. Khi yêu cầu thay đổi nghiệp vụ đã rõ, cập nhật phần đặc tả liên quan cùng thay đổi code. Nếu các nguồn mâu thuẫn về quyền, trạng thái hoặc kết quả nghiệp vụ và yêu cầu chưa giải quyết được, nêu đúng điểm cần nhóm chốt. Tiếp tục các phần độc lập đã rõ.

Tài liệu tham khảo trong workspace gồm `../outputs/Dami-7-Luong-Chinh-VI.md` và `../outputs/Dami-SRS-Use-Cases-VI.docx`. Kiểm tra chúng có tồn tại và đúng bản nhóm đang dùng. Khi thiếu nguồn cần thiết, tìm trong repo và yêu cầu bổ sung đúng phần còn thiếu. Bản tài liệu do AI tạo chỉ trở thành chuẩn nghiệp vụ khi nhóm xác nhận.

## Bảy luồng nghiệp vụ

| Mã | Luồng |
|---|---|
| MF01 | Truy cập Dami và thiết lập không gian học |
| MF02 | Học Hangul, từ vựng và phát âm |
| MF03 | Đọc hiểu, ôn ngữ pháp và luyện Shadowing |
| MF04 | Luyện thi TOPIK và xem kết quả |
| MF05 | Theo dõi tiến độ, viết nhật ký và tìm học liệu |
| MF06 | Tổ chức hoạt động và theo dõi lớp học |
| MF07 | Phân quyền và công bố học liệu |

Mỗi thay đổi phải bám tác nhân, tiền điều kiện, hậu điều kiện, thứ tự bước, nhánh thay thế và nhánh lỗi của UC tương ứng. Quyền theo mô-đun, điều kiện hoàn thành và chuyển trạng thái phải nhất quán giữa FE và BE.

## Bảo toàn hệ thống hiện tại

- Giữ cấu trúc repo, kiến trúc hiện có và hành vi của các nơi gọi ngoài phạm vi yêu cầu.
- Sửa đúng phạm vi cần thiết. Việc đổi kiến trúc, đổi framework, di chuyển hàng loạt file, đổi tên hàng loạt hoặc viết lại mô-đun cần nằm trong yêu cầu được giao.
- Tái sử dụng component, service và helper phù hợp. Refactor cục bộ chỉ khi cần để hoàn thành yêu cầu hoặc sửa nguyên nhân lỗi.
- Giữ chỉnh sửa local của thành viên khác. Kiểm tra Git diff trước và sau khi làm việc.
- Dữ liệu mẫu, trạng thái browser và dữ liệu máy chủ phải có nguồn rõ ràng. Giữ quyền truy cập khi mở màn mẫu và khi gọi API.
- Mọi thay đổi endpoint, DTO, quyền, mã lỗi hoặc schema phải được đối chiếu với cả hai repo và hợp đồng OpenAPI.
- Giữ secret trong cấu hình local hoặc biến môi trường.

## Đối chiếu Use Case Description

Trước khi sửa, xác định các mục sau trong phạm vi UC đang làm.

| Mục | Điều cần thực hiện |
|---|---|
| Tác nhân chính và phụ | Xác định ai khởi tạo, ai được thao tác và dịch vụ ngoài nào tham gia |
| Tiền điều kiện | Kiểm tra phiên, quyền, dữ liệu và trạng thái cần có |
| Luồng chính | Truy vết từ bước người dùng tới xử lý và kết quả |
| Luồng thay thế và lỗi | Gắn từng nhánh với đúng bước phát sinh, phản hồi và khả năng thử lại |
| Hậu điều kiện | Xác định dữ liệu, trạng thái và màn hình sau khi thành công hoặc thất bại |
| Chuyển tiếp | Kiểm tra liên kết với UC và MF tiếp theo |
| Tiêu chí nghiệm thu | Có bước xác minh hoặc test phù hợp cho hành vi đã thay đổi |

Các nhánh chưa có triển khai phải được báo rõ khi hoàn tất. Với nghiệp vụ cần ghi dữ liệu, kiểm tra cả việc thử lại, nộp lặp và thất bại giữa chừng khi chúng ảnh hưởng tính nhất quán.

## Áp dụng SOLID trong React

| Nguyên tắc | Cách áp dụng trong repo FE |
|---|---|
| S — Single Responsibility | Screen điều phối màn hình. Component đảm nhiệm phần giao diện cụ thể. API layer xử lý giao tiếp máy chủ. Logic nghiệp vụ thuần được tách khi có nhu cầu thực tế |
| O — Open/Closed | Mở rộng bằng props, composition hoặc cấu hình sẵn có khi phù hợp. Bảo toàn hành vi mặc định và nơi gọi cũ |
| L — Liskov Substitution | Component, hook hoặc API adapter thay thế phải giữ hợp đồng đầu vào, kết quả, lỗi và vòng đời mà nơi gọi đang dựa vào |
| I — Interface Segregation | Props và tham số phục vụ đúng chức năng người gọi cần. Tránh buộc component phụ thuộc toàn bộ session hay store khi chỉ cần một phần |
| D — Dependency Inversion | UI phụ thuộc API layer hoặc callback có trách nhiệm rõ. Tái sử dụng `src/shared/services/apiClient.js`. Tách nguồn dữ liệu qua điểm mở rộng thực sự cần cho feature |

SOLID được áp dụng theo chức năng và hợp đồng của React. Chỉ thêm abstraction hoặc dependency khi nó giải quyết nhu cầu cụ thể của yêu cầu.

## Cấu trúc và luồng frontend

- Giữ feature tại `src/features/<feature>/`. Dùng `screens/`, `components/`, `api/` theo constitution và nhu cầu feature.
- Giữ quy ước hiện có của file được sửa. Tái sử dụng UI tại `src/shared/components/` và service tại `src/shared/services/`.
- Route do `src/routes/AppRoutes.jsx` điều phối. Kiểm tra cả menu và URL trực tiếp khi thêm hoặc đổi quyền.
- Màn gọi API phải xử lý tải, kết quả, dữ liệu rỗng, validation và lỗi HTTP.
- Kiểm tra nộp lặp, trạng thái đang lưu, request bị hủy và phản hồi đến muộn khi chúng ảnh hưởng dữ liệu hiển thị.
- Giữ accessibility của form, nút, nhãn, focus, bàn phím và thông báo kết quả.
- Giữ các ràng buộc về source, chế độ demo và quyền theo vai trò khi thêm dữ liệu mẫu.
- Hợp đồng backend tại `../SWP_BL5_G3_BE/docs/api/openapi.json`.

## Kiểm tra và bàn giao

- Chạy `npm run lint`, `npm test` và `npm run build` khi thay đổi code FE.
- Kiểm tra qua route bình thường, dữ liệu mẫu hoặc máy chủ liên quan và các nhánh UC bị ảnh hưởng.
- Với thay đổi giao diện, kiểm tra trong trình duyệt ở kích thước phù hợp. Báo rõ nếu môi trường chưa cho phép kiểm tra trực quan.
- PR hoặc báo cáo hoàn thành cần ghi UC đã xử lý, file thay đổi, kết quả kiểm tra và giới hạn còn lại.
