const initials = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
const vowels = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'
const finals = ['', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']

// Lap Khoi Hangul > Lap khoi am tiet: Khoi Hangul bat dau tai U+AC00. Moi am dau co 21 nguyen am va 28 lua chon am cuoi, ke ca de trong.
export function composeSyllable(initial, vowel, final = '') {
  const first = initials.indexOf(initial)
  const middle = vowels.indexOf(vowel)
  const last = finals.indexOf(final)
  // Tra chuoi rong neu co Jamo khong hop le thay vi tao ky tu sai.
  return first < 0 || middle < 0 || last < 0 ? '' : String.fromCharCode(0xac00 + (first * 21 + middle) * 28 + last)
}
