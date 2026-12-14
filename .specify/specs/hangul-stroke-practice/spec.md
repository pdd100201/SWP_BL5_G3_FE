# Luyện viết Hangul theo từng nét

Mở rộng UC-09 bằng năm chế độ luyện. Giữ danh mục UC-08, ghi nhận mục tiêu theo ngày và thao tác xác nhận của UC-54. Người học dùng dữ liệu chữ công bố hoặc danh mục mẫu theo chế độ chạy hiện hành.

- FR-01. Khi mở lượt Theo nét, giao diện SHALL hiện đầy đủ chữ mẫu mờ, không đánh dấu đầu nét hoặc tô đậm nét kế tiếp. Nét chưa viết giữ cùng độ mờ trong suốt lượt; nét đã được chấp nhận hiện theo đúng hình đường SVG mẫu. Giao diện SHALL kiểm tra vị trí, hướng, hình dạng với đường SVG. Với nét lưu dạng đường viền khép kín, kiểm tra vị trí và độ phủ vì mẫu thiếu đường tâm có hướng. Sai nét giữ nguyên bước, tăng lỗi và đặt chuỗi đúng về 0.
- FR-02. Khi mở chi tiết, giao diện SHALL cho chọn/xem lại thứ tự các nét và hiển thị thông tin chữ, âm, cách viết và từ ví dụ có trong học liệu.
- FR-03. Khi bắt đầu Nhớ rồi viết, giao diện SHALL ẩn chữ mẫu. Khi bắt đầu Thử thách, giao diện SHALL ẩn mẫu và giới hạn mỗi lượt 20 giây. Hết giờ khóa lượt cho tới khi luyện lại.
- FR-04. Phát âm SHALL cho nghe âm ở tốc độ thường/chậm và nghe từ ví dụ nếu có. Nghe viết SHALL bắt đầu sau khi giọng mẫu phát và giấu đáp án cho tới khi người học viết đủ nét. Khi thiết bị thiếu hỗ trợ hoặc thiếu giọng tiếng Hàn, giao diện SHALL báo lý do.
- FR-05. Sau nét hợp lệ đầu tiên, ghi nhận chữ cho mục tiêu hằng ngày. Sau khi viết đủ nét, người học có thể xác nhận hoàn thành. Đổi chữ, đổi chế độ hoặc luyện lại SHALL xóa nét và bộ đếm của lượt hiện tại.
- FR-06. Khi người học kéo bút, giao diện SHALL nối điểm bằng đường cong và thu nhẹ đầu nét, đuôi nét đang viết. Khi nhấc bút, đuôi nét SHALL thu nhẹ hơn. Thiết bị có lực nhấn SHALL điều chỉnh độ dày theo lực. Chấm nét dùng tọa độ đã thu từ thao tác vẽ.
- FR-07. Khi người học chọn Xem nét hoặc Xem lại nét, giao diện SHALL phát mẫu theo thứ tự. Nét có đường tâm hiện dần từ đầu đến cuối. Nét chỉ có đường viền hiện dần toàn nét. Khi giảm chuyển động, từng nét xuất hiện theo bước. Xem mẫu giữ mực và bộ đếm của lượt luyện.
- FR-08. Khi người học chọn Thử bộ chữ mẫu, màn luyện SHALL cung cấp 14 phụ âm và 10 nguyên âm cơ bản với thứ tự nét, âm và từ ví dụ. Bộ mẫu nằm trong frontend và vẫn mở được khi danh mục máy chủ không tải được.
- FR-09. Khi nét cuối được chấp nhận, màn luyện SHALL tự mở popup với chữ, số nét và số lỗi. Người học có thể quay lại bảng, xác nhận đã luyện, viết lại hoặc chuyển chữ nếu có nhiều chữ. Đóng popup giữ kết quả hiện tại. Lượt hết giờ không mở popup.
- FR-10. Khi đặt bút, bảng viết SHALL hiện một dấu mực xanh lam nhỏ và đường mảnh liên tục theo chuyển động. Khi nét được chấp nhận, đường tay SHALL nhạt dần trong khi hình nét SVG mẫu chuyển sang xanh đậm trong khoảng một phần ba giây, không chớp hoặc xóa giữa hai trạng thái. Nét chưa viết giữ màu mờ. Sau nét cuối, chữ SHALL nhạt đi trong khoảng nửa giây trước khi hiện popup. Khi bật giảm chuyển động, bỏ các chuyển động trang trí này và hiện popup ngay.

## Nghiệm thu

- AC-01 (FR-01). Nét đúng tăng tiến độ; nét ngược, sai thứ tự hoặc lệch lớn giữ nguyên bước. Có test cho bộ đối chiếu.
- AC-02 (FR-02). Mở chi tiết, chọn từng nét, xem lại và quay lại bảng viết với tiến độ còn nguyên.
- AC-03 (FR-03/04). Đổi chế độ và xác minh mẫu bị ẩn đúng lúc, đồng hồ kết thúc lượt, nút nghe dùng giọng tiếng Hàn hoặc hiện thông báo khi giọng không có.
- AC-04 (FR-05). Từ danh mục chữ hoặc trang luyện tổng hợp, viết đủ nét rồi xác nhận. Kiểm tra tổng hợp mục tiêu theo ngày và tiến độ phiên.
- AC-05 (FR-06). Các đoạn mực nối liền và giữ điểm bắt đầu/kết thúc, đầu và đuôi nhỏ hơn thân nét, lực nhấn lớn tăng độ dày. Nét bị từ chối hoặc bị hủy chỉ xóa mực đang vẽ.
- AC-06 (FR-07). Bấm Xem nét để phát lần lượt. Dừng hoặc đợi phát hết để quay lại bảng và tiếp tục nét đang luyện. Các chế độ ẩn chữ giữ mẫu ẩn trong lượt.
- AC-07 (FR-09). Viết đủ nét trong bộ mẫu, kiểm tra kết quả và chuyển sang chữ kế tiếp. Đóng bằng Quay lại hoặc Escape giữ số nét hiện tại. Viết lại đặt bộ đếm về 0 và cho phép mở kết quả ở lượt tiếp theo.
- AC-08 (FR-10). Quan sát một nét vẽ bằng chuột hoặc bút: mực xuất hiện từ lúc đặt bút, bám theo đường đi và giữ liền mạch sau khi nhấc bút. Nét sai bị xóa. Sau nét cuối, mực nhạt rồi popup hiện; bật giảm chuyển động thì popup hiện ngay.

Ngoài phạm vi: chấm phát âm qua microphone, lưu lịch sử lượt viết lên server.
