const vocabulary = [
  ['물', 'Nước'], ['책', 'Sách'], ['집', 'Nhà'], ['밥', 'Cơm'], ['꽃', 'Hoa'],
  ['눈', 'Mắt'], ['손', 'Tay'], ['길', 'Đường'], ['옷', 'Áo quần'], ['달', 'Mặt trăng'],
  ['학교', 'Trường học'], ['친구', 'Bạn bè'], ['우유', 'Sữa'], ['사과', 'Táo'], ['모자', 'Mũ'],
  ['가방', 'Túi'], ['바다', 'Biển'], ['기차', 'Tàu hỏa'], ['바람', 'Gió'], ['하늘', 'Bầu trời'],
]

export const demoConfig = { modes: ['MEANING', 'LISTENING'], questionCounts: [5, 10, 20] }
export const demoPreview = vocabulary.slice(0, 4).map(([word]) => word)

export function demoQuestions(mode, count) {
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
