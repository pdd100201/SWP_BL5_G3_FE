import { accountRequest } from '../../../../shared/api/accountRequest.js'

/** Gửi thống kê hoàn thành chữ lên POST /api/v1/progress/me/writing; trả Promise kết quả XP từ backend. */
export function completeHangulWriting(session, result) {
  return accountRequest('/progress/me/writing', session, 'POST', result)
}
