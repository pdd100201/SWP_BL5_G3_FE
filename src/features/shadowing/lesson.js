export const lesson = {
  title: 'Chào hỏi và giao tiếp cơ bản',
  author: 'Tammy Korean',
  videoId: 'c3lzZkgKZYo',
  cues: [
    { start: 88, korean: '안녕하세요', romanization: 'annyeonghaseyo', meaning: 'Xin chào.' },
    { start: 116, korean: '만나서 반갑습니다', romanization: 'mannaseo bangapseumnida', meaning: 'Rất vui được gặp bạn.' },
    { start: 159, korean: '잘 부탁합니다', romanization: 'jal butakamnida', meaning: 'Mong được bạn giúp đỡ.' },
    { start: 212, korean: '잘 지내셨어요?', romanization: 'jal jinaesyeosseoyo?', meaning: 'Dạo này bạn có khỏe không?' },
    { start: 243, korean: '감사합니다', romanization: 'gamsahamnida', meaning: 'Cảm ơn.' },
    { start: 273, korean: '죄송합니다', romanization: 'joesonghamnida', meaning: 'Xin lỗi.' },
  ],
  end: 302,
}

// Bo phan le cua giay va them so 0 de hien thi dang phut:giay.
export function formatTime(seconds) {
  const whole = Math.floor(seconds)
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
}

// Cau dang luyen: Chon cau bat dau gan nhat truoc moc phat. Het video thi tra ve -1.
export function activeCueAt(seconds, video = lesson) {
  if (seconds >= video.end) return -1
  return video.cues.findLastIndex(cue => cue.start <= seconds)
}
