export const readingSamples = [
  {
    id: 'library', title: 'Một ngày ở thư viện',
    korean: '저는 오늘 도서관에 가요. 도서관에서 한국어 책을 읽어요.',
    translation: 'Hôm nay tôi đến thư viện. Tôi đọc sách tiếng Hàn ở thư viện.',
    pattern: '장소 + 에서', explanation: 'Dùng 에서 sau địa điểm xảy ra hành động.',
    question: 'Người viết đọc sách ở đâu?',
    options: ['Ở nhà', 'Ở thư viện', 'Ở công viên'], correct: 1,
  },
  {
    id: 'market', title: 'Đi chợ cùng bạn',
    korean: '토요일에 친구와 시장에 갔어요. 시장에서 사과와 우유를 샀어요.',
    translation: 'Thứ Bảy tôi đi chợ cùng bạn. Ở chợ, tôi mua táo và sữa.',
    pattern: '명사 + 와/과', explanation: 'Dùng 와 sau nguyên âm và 과 sau phụ âm để nối danh từ hoặc chỉ người đi cùng.',
    question: 'Người viết mua gì ở chợ?',
    options: ['Bánh mì và trứng', 'Táo và sữa', 'Gạo và thịt'], correct: 1,
  },
  {
    id: 'rain', title: 'Kế hoạch ngày mưa',
    korean: '주말에 공원에 가려고 했어요. 그런데 비가 와서 집에서 영화를 봤어요.',
    translation: 'Cuối tuần tôi định đi công viên. Nhưng vì trời mưa nên tôi xem phim ở nhà.',
    pattern: '동사 + (으)려고 하다', explanation: 'Dùng để diễn tả dự định làm một việc.',
    question: 'Vì sao người viết ở nhà?',
    options: ['Vì trời mưa', 'Vì công viên đóng cửa', 'Vì phải làm việc'], correct: 0,
  },
]
