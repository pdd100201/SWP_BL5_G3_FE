// Du lieu mau cho giao dien khi khong tai duoc bo suu tap qua phien hoc vien.
const postcards = [
  ['dawn', 'Nắng đầu ngày', '아침 햇살', '☀', 'amber', null, 'Bưu thiếp chào mừng'],
  ['rain', 'Cơn mưa bên hiên', '빗소리', '☂', 'blue', 'letter', 'Luyện viết 1 chữ hôm nay'],
  ['lantern', 'Đèn trên phố nhỏ', '골목의 등불', '✦', 'rose', 'letters-three', 'Luyện viết 3 chữ hôm nay'],
  ['tea', 'Một tách trà', '차 한 잔', '♨', 'mint', 'letters-five', 'Luyện viết 5 chữ hôm nay'],
  ['moon', 'Trăng trên mái nhà', '지붕 위 달', '☾', 'night', 'reading', 'Hoàn thành bài Đọc hiểu'],
  ['snow', 'Tuyết đầu mùa', '첫눈', '❄', 'blue', 'shadowing', 'Hoàn thành một bài Shadowing'],
  ['blossom', 'Hoa nở mùa xuân', '봄꽃', '❀', 'rose', 'topik', 'Hoàn thành một đề TOPIK'],
  ['sea', 'Bờ biển mùa hè', '여름 바다', '≈', 'mint', 'hangul', 'Xác nhận hoàn thành Luyện viết'],
]

const stickers = [
  ['hello', 'Lời chào', '안녕', '✿', 'rose', null, 'Sticker chào mừng'],
  ['pen', 'Nét chữ đầu', '첫 글자', '✎', 'amber', 'letter', 'Luyện viết 1 chữ hôm nay'],
  ['book', 'Bạn đọc nhỏ', '책 친구', '▤', 'mint', 'reading', 'Hoàn thành bài Đọc hiểu'],
  ['ear', 'Tai nghe', '듣기', '♪', 'blue', 'shadowing', 'Hoàn thành một bài Shadowing'],
  ['star', 'Ngôi sao luyện đề', '별', '★', 'night', 'topik', 'Hoàn thành một đề TOPIK'],
  ['brush', 'Bút luyện chữ', '글씨', '✒', 'rose', 'hangul', 'Xác nhận hoàn thành Luyện viết'],
]

// So buu thiep / So sticker > Da mo khoa / Sap mo: Doi cac moc hoc tap thanh trang thai mo khoa cuc bo, khong ghi vao user_rewards.
export function journalCollectibles(progress, lettersToday, earned = []) {
  const reached = {
    letter: lettersToday >= 1, 'letters-three': lettersToday >= 3, 'letters-five': lettersToday >= 5,
    reading: progress.reading?.complete, shadowing: progress.shadowing?.complete,
    topik: progress.topik?.complete, hangul: progress.hangul?.complete,
  }
  const toCards = rows => rows.map(([code, title, korean, symbol, tone, milestone, requirement]) => ({
    code, title, korean, symbol, tone, requirement,
    unlocked: !milestone || Boolean(reached[milestone]) || earned.includes(code),
  }))
  return { postcards: toCards(postcards), stickers: toCards(stickers) }
}
