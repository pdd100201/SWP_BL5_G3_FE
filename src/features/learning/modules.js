export const modules = [
  { id: 'hangul', mark: '한', name: 'Hangul & Từ vựng', category: 'NỀN TẢNG', title: 'Nguyên âm ㅏ và ㅓ', description: 'Nhận diện mặt chữ, luyện nét và ghi nhớ từ mới.', color: 'sage' },
  { id: 'reading', mark: '문', name: 'Đọc hiểu & Ngữ pháp', category: 'ĐỌC HIỂU', title: 'Một ngày ở thư viện', description: 'Đọc đoạn văn ngắn và học mẫu câu qua ngữ cảnh.', color: 'sand' },
  { id: 'topik', mark: '01', name: 'Thi thử TOPIK', category: 'KIỂM TRA', title: 'Đề mẫu TOPIK I', description: 'Làm bài nghe và đọc có giới hạn thời gian.', color: 'rose' },
  { id: 'shadowing', mark: '말', name: 'Video Shadowing', category: 'NGHE NÓI', title: 'Chào hỏi lần đầu', description: 'Nghe từng câu, đọc phụ đề và nhắc lại theo mẫu.', color: 'mist' },
]

export const topikQuestions = [
  { section: 'Nghe', audio: '학교에 가요.', prompt: 'Nghe câu mẫu và chọn địa điểm.', options: ['Nhà', 'Trường học', 'Thư viện'], correct: 1 },
  { section: 'Đọc', korean: '저는 책을 읽어요.', prompt: 'Người nói đang làm gì?', options: ['Đọc sách', 'Mua sách', 'Viết thư'], correct: 0 },
]

export const learningPaths = {
  hangul: '/practise',
  reading: '/learn/reading',
  topik: '/learn/topik',
  shadowing: '/learn/shadowing',
}

export function learningModuleAt(path) {
  if (path === '/recognize' || path === '/hangul' || path.startsWith('/hangul/')) return 'hangul'
  if (path === '/grammar') return 'reading'
  if (path === '/pronunciation' || path === '/community-shadowing' || path.startsWith('/community-shadowing/')) return 'shadowing'
  return Object.keys(learningPaths).find(id => path === learningPaths[id]
    || path === '/learn/' + id || path.startsWith('/learn/' + id + '/'))
}
