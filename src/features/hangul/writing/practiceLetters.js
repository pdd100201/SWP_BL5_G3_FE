export const practiceLetters = [
  { text: 'ㅏ', sound: '아', word: '아기', meaning: 'Em bé', note: 'Nét dọc từ trên xuống, rồi nét ngang ngắn sang phải.', paths: ['M130 55 L130 245', 'M130 150 L205 150'] },
  { text: 'ㅓ', sound: '어', word: '어머니', meaning: 'Mẹ', note: 'Nét ngang ngắn sang phải, rồi nét dọc từ trên xuống.', paths: ['M95 150 L170 150', 'M170 55 L170 245'] },
  { text: 'ㅗ', sound: '오', word: '오이', meaning: 'Dưa chuột', note: 'Nét dọc ngắn từ trên xuống, rồi nét ngang từ trái sang phải.', paths: ['M150 90 L150 180', 'M55 180 L245 180'] },
  { text: 'ㅜ', sound: '우', word: '우유', meaning: 'Sữa', note: 'Nét ngang từ trái sang phải, rồi nét dọc ngắn từ trên xuống.', paths: ['M55 120 L245 120', 'M150 120 L150 215'] },
  { text: 'ㅑ', sound: '야', word: '야구', meaning: 'Bóng chày', note: 'Viết nét dọc trước, rồi hai nét ngang ngắn sang phải, từ trên xuống.', paths: ['M130 55 L130 245', 'M130 120 L205 120', 'M130 180 L205 180'] },
  { text: 'ㅕ', sound: '여', word: '여름', meaning: 'Mùa hè', note: 'Viết hai nét ngang ngắn sang phải, từ trên xuống, rồi viết nét dọc.', paths: ['M95 120 L170 120', 'M95 180 L170 180', 'M170 55 L170 245'] },
  { text: 'ㅛ', sound: '요', word: '요리', meaning: 'Nấu ăn', note: 'Viết hai nét dọc ngắn từ trái sang phải, rồi viết nét ngang bên dưới.', paths: ['M115 90 L115 180', 'M185 90 L185 180', 'M55 180 L245 180'] },
  { text: 'ㅠ', sound: '유', word: '유리', meaning: 'Thủy tinh', note: 'Viết nét ngang trước, rồi hai nét dọc ngắn từ trái sang phải.', paths: ['M55 120 L245 120', 'M115 120 L115 215', 'M185 120 L185 215'] },
  { text: 'ㅡ', sound: '으', word: '으뜸', meaning: 'Đứng đầu', note: 'Viết một nét ngang từ trái sang phải.', paths: ['M55 150 L245 150'] },
  { text: 'ㅣ', sound: '이', word: '이름', meaning: 'Tên', note: 'Viết một nét dọc từ trên xuống.', paths: ['M150 55 L150 245'] },
  { text: 'ㄱ', sound: '가', word: '가방', meaning: 'Túi xách', note: 'Kéo ngang sang phải rồi gấp xuống mà không nhấc bút.', paths: ['M75 85 H225 V225'] },
  { text: 'ㄴ', sound: '나', word: '나무', meaning: 'Cây', note: 'Kéo dọc xuống rồi gấp sang phải mà không nhấc bút.', paths: ['M75 75 V220 H225'] },
  { text: 'ㄷ', sound: '다', word: '다리', meaning: 'Cây cầu', note: 'Viết nét ngang trên, sau đó viết nét gấp ㄴ.', paths: ['M75 80 H225', 'M75 80 V220 H225'] },
  { text: 'ㄹ', sound: '라', word: '라디오', meaning: 'Radio', note: 'Viết nét gấp trên, nét ngang giữa, rồi nét gấp dưới.', paths: ['M75 75 H225 V150', 'M75 150 H225', 'M75 150 V225 H225'] },
  { text: 'ㅁ', sound: '마', word: '마음', meaning: 'Tấm lòng', note: 'Viết cạnh trái, gấp từ cạnh trên xuống cạnh phải, rồi khép đáy.', paths: ['M80 80 V220', 'M80 80 H220 V220', 'M80 220 H220'] },
  { text: 'ㅂ', sound: '바', word: '바다', meaning: 'Biển', note: 'Viết hai cạnh dọc từ trái sang phải, sau đó viết hai nét ngang từ trên xuống.', paths: ['M85 70 V225', 'M215 70 V225', 'M85 145 H215', 'M85 225 H215'] },
  { text: 'ㅅ', sound: '사', word: '사과', meaning: 'Táo', note: 'Viết nét xiên xuống trái trước, sau đó viết nét xiên xuống phải.', paths: ['M150 75 Q130 170 75 220', 'M130 142 Q169 182 225 220'] },
  { text: 'ㅇ', sound: '이응', word: '아이', meaning: 'Trẻ em', note: 'Bắt đầu ở đỉnh và viết vòng tròn ngược chiều kim đồng hồ.', paths: ['M150 72 A78 78 0 0 0 150 228 A78 78 0 0 0 150 72'] },
  { text: 'ㅈ', sound: '자', word: '자동차', meaning: 'Ô tô', note: 'Viết nét ngang trên, rồi hai nét xiên xuống trái và xuống phải.', paths: ['M80 90 H220', 'M150 90 Q130 175 75 225', 'M130 150 Q169 185 225 225'] },
  { text: 'ㅊ', sound: '차', word: '차', meaning: 'Trà', note: 'Viết nét ngắn ở đỉnh, nét ngang dài, rồi hai nét xiên.', paths: ['M126 58 H174', 'M80 105 H220', 'M150 105 Q130 180 75 228', 'M130 155 Q169 190 225 228'] },
  { text: 'ㅋ', sound: '카', word: '카메라', meaning: 'Máy ảnh', note: 'Viết nét gấp ㄱ, rồi thêm nét ngang ở giữa.', paths: ['M75 80 H225 V225', 'M75 145 H225'] },
  { text: 'ㅌ', sound: '타', word: '타조', meaning: 'Đà điểu', note: 'Viết hai nét ngang từ trên xuống, sau đó viết nét gấp ㄴ.', paths: ['M75 75 H225', 'M75 150 H210', 'M75 75 V225 H225'] },
  { text: 'ㅍ', sound: '파', word: '파도', meaning: 'Sóng biển', note: 'Viết nét ngang trên, hai nét dọc ở giữa, rồi nét ngang dưới.', paths: ['M70 85 H230', 'M110 85 V215', 'M190 85 V215', 'M65 215 H235'] },
  { text: 'ㅎ', sound: '하', word: '하늘', meaning: 'Bầu trời', note: 'Viết nét ngang ngắn trên cùng, nét ngang dài, rồi vòng tròn ngược chiều kim đồng hồ.', paths: ['M125 60 H175', 'M75 108 H225', 'M150 133 A51 51 0 0 0 150 235 A51 51 0 0 0 150 133'] },
]

export function expectedStrokeCount(text) {
  return practiceLetters.find(letter => letter.text === text)?.paths.length ?? null
}
