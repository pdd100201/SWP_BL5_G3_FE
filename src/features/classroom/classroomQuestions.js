import { demoQuestions } from '../hangul/index.js'

const sentences = [
  '저는 사과를 먹어요', '친구가 책을 읽어요', '동생이 우유를 마셔요', '아이가 공원에서 놀아요',
  '엄마가 음식을 만들어요', '학생이 학교에 가요', '저는 음악을 들어요', '언니가 편지를 써요',
  '친구가 영화를 봐요', '동생이 방을 청소해요', '선생님이 한국어를 가르쳐요', '형이 축구를 해요',
  '저는 아침에 운동해요', '친구가 빨리 달려요', '아이가 그림을 그려요', '아빠가 신문을 읽어요',
]

function shuffle(items) {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const partner = Math.floor(Math.random() * (index + 1))
    ;[copy[index], copy[partner]] = [copy[partner], copy[index]]
  }
  return copy
}

export function classroomQuestions(source, mode, count) {
  if (source === 'sentences') {
    return shuffle(sentences).slice(0, count).map(sentence => {
      const [first, second, last] = sentence.split(' ')
      const choices = shuffle([sentence, [last, first, second].join(' '), [second, last, first].join(' ')])
      return {
        id: sentence, prompt: [last, first, second].join(' / '), correct: sentence,
        explanation: sentence, kind: 'sentence',
        choices: choices.map(text => ({ id: text, text })),
      }
    })
  }
  const listening = new Map(demoQuestions('LISTENING', 20, source).map(item => [item.id, item]))
  return shuffle(demoQuestions('MEANING', 20, source)).slice(0, count).map((item, index) => {
    const listen = mode === 'listen' || (mode === 'mixed' && index % 2 === 1)
    const question = listen ? listening.get(item.id) : item
    return { ...question, choices: shuffle(question.choices), kind: listen ? 'listen' : 'meaning' }
  })
}
