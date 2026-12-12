import { initialCatalog } from './catalog.js'

const firstLetter = initialCatalog.hangul[0]
const greetingVideo = initialCatalog.shadowing[0].published
const sampleTest = initialCatalog.topik[0].published

export const staffDemoCatalog = {
  hangul: [
    ...initialCatalog.hangul.map(record => record.id === firstLetter.id ? {
      ...record,
      draft: { ...record.published, note: record.published.note + ' Viết lại một lần theo trí nhớ.' },
    } : record),
    {
      id: 'sample-hangul-i',
      draft: { text: 'ㅣ', sound: '이', word: '이름', meaning: 'Tên', note: 'Viết nét dọc từ trên xuống.', paths: ['M150 55 L150 245'] },
    },
  ],
  shadowing: [...initialCatalog.shadowing, {
    id: 'sample-shadowing-introduction',
    draft: { ...greetingVideo, title: 'Lời chào và giới thiệu bản thân', cues: greetingVideo.cues.slice(0, 3) },
  }],
  topik: [...initialCatalog.topik, {
    id: 'sample-topik-announcement',
    draft: {
      ...sampleTest, title: 'TOPIK I · Đọc thông báo thư viện', duration: 5,
      questions: [
        { section: 'Nghe', audio: '도서관은 아홉 시에 문을 열어요.', prompt: 'Thư viện mở cửa lúc mấy giờ?', options: ['8 giờ', '9 giờ', '10 giờ'], correct: 1 },
        { section: 'Đọc', korean: '월요일에는 도서관이 쉽니다.', prompt: 'Thư viện nghỉ vào ngày nào?', options: ['Thứ Hai', 'Thứ Ba', 'Chủ nhật'], correct: 0 },
      ],
    },
  }],
}
