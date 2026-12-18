import * as XLSX from 'xlsx'
import { mkdirSync } from 'node:fs'

const rows = [
  ['match-001', 'meaning', '학교 có nghĩa là gì?', 'Trường học', 'Bệnh viện', 'Bạn bè', 'Gia đình', 'A', '학교 nghĩa là trường học.'],
  ['match-002', 'meaning', '사과 có nghĩa là gì?', 'Quả táo', 'Quả cam', 'Quả chuối', 'Quả lê', 'A', '사과 nghĩa là quả táo.'],
  ['match-003', 'listen', '안녕하세요', 'Xin chào', 'Cảm ơn', 'Xin lỗi', 'Tạm biệt', 'A', '안녕하세요 là xin chào.'],
  ['match-004', 'listen', '감사합니다', 'Xin chào', 'Cảm ơn', 'Không có gì', 'Xin lỗi', 'B', '감사합니다 là cảm ơn.'],
  ['match-005', 'sentence', 'Chọn câu đúng để nói Tôi là học sinh.', '저는 학생입니다.', '저는 선생님입니다.', '저는 의사입니다.', '저는 친구입니다.', 'A', '저는 학생입니다 nghĩa là Tôi là học sinh.'],
  ['match-006', 'sentence', 'Chọn câu đúng để nói Tôi đi học.', '학교가 책입니다.', '학교에 가요.', '학교를 먹어요.', '학교가 좋아요.', 'B', '학교에 가요 nghĩa là Tôi đi học.'],
  ['match-007', 'meaning', '친구 có nghĩa là gì?', 'Gia đình', 'Bạn bè', 'Giáo viên', 'Học sinh', 'B', '친구 nghĩa là bạn bè.'],
  ['match-008', 'meaning', '물 có nghĩa là gì?', 'Cơm', 'Nước', 'Sữa', 'Trà', 'B', '물 nghĩa là nước.'],
  ['match-009', 'listen', '잘 자요', 'Chúc ngủ ngon', 'Chúc may mắn', 'Xin chào', 'Hẹn gặp lại', 'A', '잘 자요 là chúc ngủ ngon.'],
  ['match-010', 'sentence', 'Chọn câu đúng để nói Tôi thích tiếng Hàn.', '한국어를 좋아해요.', '한국어를 마셔요.', '한국어에 가요.', '한국어가 학생이에요.', 'A', '한국어를 좋아해요 nghĩa là Tôi thích tiếng Hàn.'],
]
const headers = ['Mã', 'Loại câu hỏi', 'Câu hỏi / nội dung nghe', 'Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D', 'Đáp án đúng', 'Giải thích']
const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
sheet['!cols'] = headers.map((_, index) => ({ wch: index === 2 || index === 8 ? 52 : 22 }))
const readme = XLSX.utils.aoa_to_sheet([
  ['Hướng dẫn nhập câu hỏi thi đấu'],
  ['Loại câu hỏi hợp lệ: meaning, listen, sentence.'],
  ['Đáp án đúng nhập A, B, C hoặc D.'],
  ['Mỗi dòng dữ liệu là một câu hỏi mới.'],
])
const workbook = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(workbook, sheet, 'Cau hoi thi dau')
XLSX.utils.book_append_sheet(workbook, readme, 'README')
mkdirSync('../outputs', { recursive: true })
XLSX.writeFile(workbook, '../outputs/classroom-question-sample-10.xlsx')
