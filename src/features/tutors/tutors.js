export const locations = ['Online', 'Hà Nội', 'TP.HCM', 'Đà Nẵng']
export const subjects = ['Hangul', 'Giao tiếp', 'Phát âm', 'TOPIK I', 'TOPIK II']

export const tutors = [
  {
    id: 'minh-anh', name: 'Minh Anh', initials: 'MA', credential: 'TOPIK 5',
    phone: '0901 234 567', locations: ['Online', 'Hà Nội'], subjects: ['Hangul', 'Phát âm'],
    lesson: 'Hangul từ đầu', description: 'Nhận diện chữ cái, luyện viết theo nét và đọc âm tiết qua từ ngắn.',
    format: 'Kèm 1:1 · 45 phút',
  },
  {
    id: 'bao-ngoc', name: 'Bảo Ngọc', initials: 'BN', credential: 'TOPIK 6',
    phone: '0902 345 678', locations: ['Online', 'TP.HCM'], subjects: ['TOPIK I', 'TOPIK II'],
    lesson: 'Luyện đề TOPIK', description: 'Thực hành theo từng dạng bài, chữa câu sai và rà lại từ vựng sau mỗi buổi.',
    format: 'Nhóm nhỏ · 60 phút',
  },
  {
    id: 'quang-huy', name: 'Quang Huy', initials: 'QH', credential: 'TOPIK 5',
    phone: '0903 456 789', locations: ['Đà Nẵng'], subjects: ['Giao tiếp', 'Phát âm'],
    lesson: 'Giao tiếp tiếng Hàn hằng ngày', description: 'Luyện chào hỏi, gọi món và hỏi đường qua các đoạn hội thoại ngắn.',
    format: 'Kèm 1:1 · 45 phút',
  },
  {
    id: 'thao-linh', name: 'Thảo Linh', initials: 'TL', credential: 'TOPIK 6',
    phone: '0904 567 890', locations: ['Online'], subjects: ['Giao tiếp', 'TOPIK I'],
    lesson: 'Tiếng Hàn sơ cấp theo chủ đề', description: 'Ôn cấu trúc câu cơ bản và áp dụng vào các tình huống giới thiệu, mua sắm và đi lại.',
    format: 'Nhóm nhỏ · 60 phút',
  },
]

function searchText(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

export function findTutors({ query = '', location = '', subject = '' } = {}, items = tutors) {
  const keyword = searchText(query.trim())
  return items.filter(tutor =>
    (!location || tutor.locations.includes(location))
    && (!subject || tutor.subjects.includes(subject))
    && searchText([tutor.name, tutor.credential, tutor.phone, tutor.lesson, ...tutor.subjects].join(' ')).includes(keyword),
  )
}
