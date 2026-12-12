const topics = [
  [1, 'Trợ từ', 'Nơi diễn ra hành động', 'N + 에서', 'Gắn sau danh từ chỉ nơi chốn để nói hành động diễn ra ở đâu.', '도서관에서 책을 읽어요.', 'Tôi đọc sách ở thư viện.'],
  [1, 'Trợ từ', 'Điểm đến', 'N + 에', 'Gắn sau địa điểm đích với các động từ di chuyển như 가다 và 오다.', '학교에 가요.', 'Tôi đi đến trường.'],
  [2, 'Đuôi câu', 'Diễn đạt mong muốn', 'V + 고 싶다', 'Gắn sau thân động từ để nói việc mình muốn làm.', '한국에 가고 싶어요.', 'Tôi muốn đi Hàn Quốc.'],
  [2, 'Liên kết', 'Liệt kê hành động', 'V + 고', 'Nối các hành động hoặc trạng thái trong cùng một câu.', '책을 읽고 음악을 들어요.', 'Tôi đọc sách và nghe nhạc.'],
  [3, 'Liên kết', 'Điều kiện', 'V/A + (으)면', 'Dùng để nêu điều kiện cho mệnh đề sau.', '시간이 있으면 같이 가요.', 'Nếu có thời gian thì đi cùng nhau nhé.'],
  [4, 'Đuôi câu', 'Kinh nghiệm', 'V + (으)ㄴ 적이 있다', 'Dùng khi kể về một việc đã từng làm.', '제주도에 가 본 적이 있어요.', 'Tôi đã từng đến đảo Jeju.'],
  [5, 'Liên kết', 'Nhượng bộ', 'V/A + 더라도', 'Diễn đạt kết quả vẫn giữ nguyên dù điều kiện thay đổi.', '늦더라도 꼭 연락해 주세요.', 'Dù muộn thì cũng hãy liên lạc nhé.'],
  [6, 'Liên kết', 'Lý do', 'V/A + (으)므로', 'Nêu nguyên nhân, thường gặp trong văn viết hoặc thông báo trang trọng.', '공사 중이므로 출입을 금합니다.', 'Cấm ra vào vì đang thi công.'],
]

export const grammarDemo = topics.map(([level, category, title, pattern, explanation, korean, translation], index) => ({
  code: 'sample-' + (index + 1), level, category, title, pattern, explanation,
  examples: [{ korean, translation }],
}))
