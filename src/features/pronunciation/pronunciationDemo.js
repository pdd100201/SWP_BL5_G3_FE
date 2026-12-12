const content = [
  ['Nguyên âm cơ bản', 'Luyện phân biệt ㅏ, ㅓ, ㅗ và ㅜ.', ['아', '어', '오', '우']],
  ['Phụ âm đầu', 'So sánh phụ âm thường, căng và bật hơi.', ['가', '까', '카']],
  ['Phụ âm cuối', 'Nghe cách kết thúc âm tiết có 받침.', ['밥', '옷', '책']],
  ['Nối âm', 'Nghe cách phụ âm cuối nối sang âm tiết sau.', ['음악', '책을', '옷이']],
  ['Biến âm phụ âm cuối', 'Nghe phụ âm cuối biến thành âm mũi trước ㄴ hoặc ㅁ.', ['국물', '앞문', '받는']],
  ['Ngữ điệu câu', 'So sánh ngữ điệu cuối câu kể, câu hỏi và câu đề nghị.', ['집에 가요.', '집에 가요?', '같이 가요.']],
]

export const demoStages = content.map(([title, description, examples], index) => {
  const code = 'stage-' + (index + 1)
  const sounds = examples.map((hangul, position) => ({
    code: code + '-' + position, hangul, guidance: description,
  }))
  return { code, title, description, lessons: [{ code, title, sounds }] }
})

export const demoSounds = demoStages.flatMap(stage => stage.lessons[0].sounds)
