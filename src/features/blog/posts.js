export const posts = [
  {
    slug: 'lam-quen-voi-hangul',
    title: 'Làm quen với Hangul qua các khối âm tiết',
    category: 'Hangul',
    preview: 'Nhìn cách phụ âm và nguyên âm ghép lại để đọc những âm tiết tiếng Hàn đầu tiên.',
    cover: ['ㄱ', 'ㅏ', '가'],
    sections: [
      {
        title: 'Nhìn từng khối, tách từng chữ',
        text: 'Trong tiếng Hàn, một âm tiết thường được viết thành một khối. Khối có phụ âm đầu, nguyên âm và đôi khi có phụ âm cuối. Hãy thử tách 가 thành ㄱ và ㅏ, rồi đọc cả khối một lần.',
      },
      {
        title: 'Quan sát vị trí của nguyên âm',
        text: 'Với ㅏ, nguyên âm đứng bên phải phụ âm đầu, như 가. Với ㅗ, nguyên âm nằm bên dưới phụ âm đầu, như 고. Khi có phụ âm cuối, nó nằm ở đáy khối, như ㄴ trong 간.',
      },
      {
        title: 'Tập viết trước khi tăng tốc',
        text: 'Viết 가, 고 và 간 mỗi chữ một dòng. Sau đó che mẫu, viết lại và kiểm tra xem các thành phần có nằm đúng vị trí không. Khi đã quen, thử nhận diện những khối âm tiết này trong một từ dài hơn.',
      },
    ],
    activity: { path: '/practise', label: 'Luyện viết Hangul' },
  },
  {
    slug: 'luyen-nghe-va-nhac-lai',
    title: 'Luyện nói theo video với một câu ngắn',
    category: 'Nghe nói',
    preview: 'Chọn một câu vừa sức, nghe nhịp nói rồi tập nhắc lại theo giọng mẫu.',
    cover: ['듣기', '말하기'],
    sections: [
      {
        title: 'Chọn một câu bạn hiểu',
        text: 'Bắt đầu với một câu ngắn như 안녕하세요. Nghe hết câu một lần và dùng bản dịch để kiểm tra ý nghĩa. Khi đã hiểu, tập trung vào cách người nói nối các âm và ngắt nhịp.',
      },
      {
        title: 'Nhắc lại khi video đang phát',
        text: 'Phát lại đúng mốc của câu. Ở lượt đầu, có thể dừng video rồi nhắc lại. Ở lượt sau, thử nói khi video còn chạy, đi chậm hơn giọng mẫu một chút nếu cần.',
      },
      {
        title: 'Chọn một điểm để sửa',
        text: 'Nghe lại và để ý một chỗ bạn hay ngắt hoặc bỏ sót âm. Tập lại đoạn đó vài lần trước khi chuyển câu. Buổi sau, thử nhắc lại câu cũ mà không nhìn phiên âm.',
      },
    ],
    activity: { path: '/learn/shadowing/practice', label: 'Mở bài Shadowing' },
  },
]

export function findPost(slug, items = posts) {
  return items.find(post => post.slug === slug)
}
