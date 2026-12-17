export const catalogKinds = {
  grammar: { title: 'Ngữ pháp', fields: [['title', 'Tiêu đề', 'required'], ['level', 'Cấp độ', 'required'], ['category', 'Phân loại', 'required'], ['pattern', 'Mẫu câu', 'required'], ['explanation', 'Giải thích', 'textarea']] },
  sounds: { title: 'Bảng âm', fields: [['hangul', 'Hangul', 'required'], ['group', 'Nhóm âm', 'required'], ['romanization', 'Phiên âm'], ['audioUrl', 'URL âm thanh', 'url'], ['guidance', 'Mô tả cách phát âm', 'textarea']] },
  pronunciation: { title: 'Lộ trình phát âm', fields: [['title', 'Tiêu đề', 'required'], ['collectionCode', 'Mã bộ học', 'required'], ['collectionTitle', 'Tên bộ học', 'required']] },
  reading: { title: 'Bài đọc hiểu', fields: [['title', 'Tiêu đề', 'required'], ['collectionCode', 'Mã bộ học', 'required'], ['collectionTitle', 'Tên bộ học', 'required'], ['korean', 'Bài đọc tiếng Hàn', 'textarea'], ['translation', 'Bản dịch', 'textarea']] },
  library: { title: 'Thư viện', fields: [['title', 'Tiêu đề', 'required'], ['description', 'Mô tả', 'textarea'], ['category', 'Phân loại'], ['path', 'Đường dẫn trong ứng dụng'], ['url', 'URL nguồn', 'url']] },
  books: { title: 'Sách', fields: [['title', 'Tên sách', 'required'], ['description', 'Mô tả', 'textarea'], ['publisher', 'Đơn vị phát hành'], ['seller', 'Nhà bán'], ['url', 'URL nguồn', 'url']] },
  podcasts: { title: 'Podcast', fields: [['title', 'Tiêu đề', 'required'], ['description', 'Mô tả', 'textarea'], ['channel', 'Kênh'], ['platform', 'Nền tảng'], ['url', 'URL nguồn', 'url'], ['videoId', 'Mã video']] },
  blog: { title: 'Blog', fields: [['title', 'Tiêu đề', 'required'], ['category', 'Phân loại'], ['preview', 'Giới thiệu', 'textarea']] },
  tutors: { title: 'Gia sư', fields: [['name', 'Tên gia sư', 'required'], ['initials', 'Tên viết tắt'], ['credential', 'Chứng chỉ'], ['lesson', 'Tên lớp'], ['description', 'Giới thiệu lớp', 'textarea'], ['format', 'Hình thức học']] },
}

export const statuses = { ALL: 'Tất cả', DRAFT: 'Có bản nháp', PUBLISHED: 'Đang công bố', PUBLISHED_WITH_DRAFT: 'Công bố có bản sửa nháp' }

export function youtubeVideoId(link) {
  if (!link?.trim()) return ''
  try {
    const url = new URL(link)
    const host = url.hostname.toLowerCase().replace(/^www\./, '')
    let id = ''
    if (host === 'youtu.be') id = url.pathname.split('/')[1]
    else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') id = url.searchParams.get('v') ?? ''
      else if (/^\/(shorts|embed|live)\//.test(url.pathname)) id = url.pathname.split('/')[2]
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id) ? id : ''
  } catch { return '' }
}

export function initialData(kind, source = {}) {
  const data = Object.fromEntries(catalogKinds[kind].fields.map(([key]) => [key, '']))
  if (kind === 'grammar') data.examples = []
  if (kind === 'pronunciation') Object.assign(data, { soundCodes: [], displayOrder: '', description: '' })
  if (kind === 'reading') Object.assign(data, { questions: [], grammarCode: '', grammarCodes: [], grammarItems: [], grammarNote: '', level: '' })
  if (kind === 'blog') Object.assign(data, { cover: [], sections: [], activity: null, publishedAt: null })
  if (kind === 'podcasts') data.publishedAt = null
  if (kind === 'tutors') Object.assign(data, { locations: [], subjects: [] })
  const result = structuredClone({ ...data, ...source })
  if (kind === 'reading' && !result.level) {
    const match = String(result.collectionTitle ?? '').match(/TOPIK\s*(VI|IV|V|III|II|I|[1-6])/i)
    const roman = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6 }
    if (match) result.level = Number(match[1]) || roman[match[1].toUpperCase()] || ''
  }
  return result
}
