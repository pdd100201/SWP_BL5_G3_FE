const syllables = [
  ['물', 'Nước'], ['책', 'Sách'], ['집', 'Nhà'], ['밥', 'Cơm'], ['꽃', 'Hoa'],
  ['눈', 'Mắt'], ['손', 'Tay'], ['길', 'Đường'], ['옷', 'Áo quần'], ['달', 'Mặt trăng'],
  ['산', 'Núi'], ['문', 'Cửa'], ['밤', 'Đêm'], ['불', 'Lửa'], ['별', 'Ngôi sao'],
  ['말', 'Lời nói'], ['차', 'Trà'], ['배', 'Quả lê'], ['방', 'Phòng'], ['꿈', 'Giấc mơ'],
]

const words = [
  ['학교', 'Trường học'], ['친구', 'Bạn bè'], ['우유', 'Sữa'], ['사과', 'Táo'], ['모자', 'Mũ'],
  ['가방', 'Túi'], ['바다', 'Biển'], ['기차', 'Tàu hỏa'], ['바람', 'Gió'], ['하늘', 'Bầu trời'],
  ['도서관', 'Thư viện'], ['공원', 'Công viên'], ['시장', 'Chợ'], ['신문', 'Báo'], ['연필', 'Bút chì'],
  ['가족', 'Gia đình'], ['수박', 'Dưa hấu'], ['의자', 'Ghế'], ['우산', 'Ô'], ['학교생활', 'Đời sống học đường'],
]

export const demoConfig = { modes: ['MEANING', 'LISTENING'], questionCounts: [5, 10, 20] }
export const demoGroups = { syllables: 'Một âm tiết', words: 'Nhiều âm tiết' }

export function demoQuestions(mode, count, group = 'syllables') {
  const vocabulary = group === 'words' ? words : syllables
  return vocabulary.slice(0, count).map(([prompt, meaning], index) => {
    const correct = vocabulary[index]
    const options = Array.from({ length: 4 }, (_, offset) => vocabulary[(index + offset) % vocabulary.length])
    const shift = index % options.length
    const choices = [...options.slice(shift), ...options.slice(0, shift)].map(pair => ({
      id: pair[0], text: pair[mode === 'MEANING' ? 1 : 0],
    }))
    return { id: prompt, prompt, choices, correct: correct[0], explanation: prompt + ' · ' + meaning }
  })
}
