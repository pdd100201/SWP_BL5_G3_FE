import { useLandingLanguage } from '../language-settings/index.js'

const english = {
  'Nhật ký': 'Journal',
  'Những dấu mốc trong hành trình học tiếng Hàn.': 'Milestones in your Korean learning journey.',
  'Hành trình': 'Your journey', 'qua từng dấu mốc': 'through every milestone',
  'Bưu thiếp': 'Postcards', 'Sticker': 'Stickers', 'Nhật ký viết': 'Written journal',
  'Sổ bưu thiếp': 'Postcard book', 'Sổ sticker': 'Sticker book',
  'Đã mở khóa': 'Unlocked', 'Sắp mở': 'Coming up', 'Chưa mở khóa': 'Locked',
  'Bạn đã mở tất cả phần thưởng.': 'You have unlocked all rewards.',
  'Làm nhiệm vụ': 'Do the task', 'lượt': 'times', 'Sao chép lời': 'Copy quote',
  'Đã sao chép lời bưu thiếp.': 'Postcard quote copied.',
  'Trình duyệt không cho phép sao chép.': 'Your browser could not copy the quote.',
  'Đăng nhập bằng tài khoản học viên để mở nhật ký viết.': 'Sign in with a learner account to write a journal entry.',
  'Đăng nhập': 'Sign in',
  'Luyện viết chữ Hangul': 'Practice writing Hangul', 'Hoàn thành bài Đọc hiểu': 'Complete a Reading lesson',
  'Hoàn thành bài Shadowing': 'Complete a Shadowing lesson', 'Hoàn thành đề TOPIK': 'Complete a TOPIK test',
  'Hoàn thành bài Ngữ pháp': 'Complete a Grammar lesson', 'Hoàn thành bài Nhận diện': 'Complete a Recognition lesson',
  'Hoàn thành bài Phát âm': 'Complete a Pronunciation lesson',
  'Viết nhật ký': 'Write a journal entry', 'Tiêu đề': 'Title', 'Ngày': 'Date', 'Nội dung': 'Content',
  'Lưu nhật ký': 'Save entry', 'Đang lưu…': 'Saving…', 'Đã lưu nhật ký.': 'Journal entry saved.',
  'Không tải được nhật ký.': 'Could not load journal entries.',
  'Không lưu được nhật ký. Hãy kiểm tra thông tin.': 'Could not save the entry. Check the information.',
  'Đang tải…': 'Loading…', 'Chưa có bài viết.': 'No entries yet.',
  'Xóa': 'Delete', 'Xóa bài nhật ký này?': 'Delete this journal entry?',
  'Không xóa được nhật ký.': 'Could not delete the journal entry.', 'Hủy': 'Cancel',
  'Tìm kiếm nhật ký': 'Search journal entries', 'Tìm kiếm nhật ký...': 'Search journal entries...',
  'Tháng': 'Month', 'Lọc theo tháng': 'Filter by month', 'Lọc theo cảm xúc': 'Filter by mood',
  'Tất cả cảm xúc': 'All moods', 'Tạo nhật ký mới': 'Create new entry',
  'Trầm lắng': 'Reflective', 'Vui vẻ': 'Happy', 'Quyết tâm': 'Determined', 'Thư thái': 'Peaceful', 'Buồn': 'Sad',
  'Hôm nay': 'Today', 'từ': 'words', 'câu tiếng Hàn': 'Korean sentences',
  'Sửa': 'Edit', 'Hiển thị': 'Showing', 'trên tổng số': 'of', 'nhật ký': 'entries',
  'Trang trước': 'Previous page', 'Trang sau': 'Next page', 'Chỉnh sửa nhật ký': 'Edit journal entry',
  'Ghi lại một dấu mốc trong hành trình học tiếng Hàn.': 'Record a milestone in your Korean learning journey.',
  'Cảm xúc': 'Mood', 'Chọn cảm xúc': 'Choose a mood', 'Câu tiếng Hàn': 'Korean sentence',
  'Đóng': 'Close', 'Lưu thay đổi': 'Save changes', 'Đã cập nhật nhật ký.': 'Journal entry updated.',
  'Đã xóa nhật ký.': 'Journal entry deleted.', 'Xác nhận cập nhật': 'Confirm update',
  'Lưu thay đổi cho bài nhật ký này?': 'Save changes to this journal entry?',
}

// Nhat ky > VI / EN: Chon ban dich theo ngon ngu giao dien va dung lai nhan goc khi thieu ban dich.
export function useJournalText() {
  const [language] = useLandingLanguage()
  return { language, t: text => language === 'en' ? english[text] ?? text : text }
}
