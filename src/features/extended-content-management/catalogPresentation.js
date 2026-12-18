const presentations = {
  grammar: {
    title: 'Ngữ pháp tiếng Hàn', noun: 'chủ điểm', action: 'chủ điểm ngữ pháp',
    description: 'Quản lý các mẫu câu, cách dùng và ví dụ ngữ pháp tiếng Hàn.',
    search: 'Tìm theo mẫu câu, giải thích, mã...', filter: 'Phân loại', filterKey: 'category',
    columns: [['title', 'Tiêu đề'], ['category', 'Phân loại'], ['pattern', 'Mẫu câu'], ['level', 'Cấp độ'], ['id', 'Mã hệ thống']],
  },
  sounds: {
    title: 'Luyện phát âm', noun: 'từ vựng', action: 'từ vựng',
    description: 'Quản lý từ vựng theo chủ đề để người học luyện phát âm.',
    search: 'Tìm theo từ tiếng Hàn, phiên âm, mã...', filter: 'Chủ đề từ vựng', filterKey: 'group',
    columns: [['sound', 'Từ tiếng Hàn'], ['meaning', 'Nghĩa tiếng Việt'], ['pronunciation', 'Phiên âm & âm thanh'], ['group', 'Chủ đề từ vựng']],
  },
  pronunciation: {
    title: 'Lộ trình phát âm', noun: 'chặng', action: 'lộ trình phát âm',
    description: 'Quản lý lộ trình bài học phát âm, quy tắc biến âm, audio mẫu và bài luyện đọc.',
    search: 'Tìm theo tên bài phát âm, quy tắc, mã...', filter: 'Chuyên đề', filterKey: 'collectionTitle',
    columns: [['order', 'Thứ tự'], ['title', 'Tên bài phát âm'], ['topic', 'Chuyên đề'], ['content', 'Nội dung đi kèm'], ['id', 'Mã hệ thống']],
  },
  reading: {
    title: 'Bài đọc hiểu', noun: 'bài đọc', action: 'bài đọc hiểu',
    description: 'Quản lý kho bài đọc tiếng Hàn phân cấp, từ vựng chú thích, audio luyện nghe và câu hỏi đọc hiểu.',
    search: 'Tìm theo tiêu đề bài đọc, nội dung, mã...', filter: 'Cấp độ', filterKey: 'level',
    columns: [['title', 'Tiêu đề bài đọc'], ['topic', 'Chủ đề'], ['level', 'Cấp độ'], ['content', 'Chỉ số nội dung'], ['id', 'Mã hệ thống']],
  },
  library: {
    title: 'Thư viện', noun: 'tài liệu', action: 'tài liệu thư viện',
    description: 'Quản lý kho tài liệu bổ trợ, bảng luyện viết, bộ đề luyện tập và học liệu tải về cho học viên.',
    search: 'Tìm theo tên tài liệu, chuyên mục, mã...', filter: 'Chuyên mục', filterKey: 'category',
    columns: [['title', 'Tên tài liệu'], ['category', 'Chuyên mục & định dạng'], ['description', 'Mô tả ngắn'], ['id', 'Mã hệ thống']],
  },
  books: {
    title: 'Sách', noun: 'đầu sách', action: 'đầu sách',
    description: 'Quản lý danh mục giáo trình, sách luyện đọc, file PDF và bộ audio đính kèm theo từng đầu sách.',
    search: 'Tìm theo tên sách, đơn vị phát hành, mã...', filter: 'Cấp độ / dòng sách', filterKey: 'category',
    columns: [['title', 'Tên sách'], ['author', 'Tác giả / nhà xuất bản'], ['content', 'Định dạng & học liệu'], ['id', 'Mã hệ thống']],
  },
  blog: {
    title: 'Blog', noun: 'bài viết', action: 'bài viết',
    description: 'Quản lý bài viết chia sẻ kinh nghiệm học tiếng Hàn, lộ trình tự học, văn hóa và tin tức cập nhật.',
    search: 'Tìm theo tiêu đề bài viết, tag, slug...', filter: 'Danh mục Blog', filterKey: 'category',
    columns: [['title', 'Bài viết'], ['category', 'Danh mục'], ['author', 'Tác giả & ngày xuất bản'], ['id', 'Đường dẫn']],
  },
  podcasts: {
    title: 'Podcast', noun: 'tập podcast', action: 'tập podcast',
    description: 'Quản lý các tập podcast và nội dung nghe tiếng Hàn đã công bố.',
    search: 'Tìm theo tiêu đề, kênh, mã...', filter: 'Nền tảng', filterKey: 'platform',
    columns: [['title', 'Tiêu đề'], ['author', 'Kênh'], ['category', 'Nền tảng'], ['content', 'Mã video'], ['id', 'Mã hệ thống']],
  },
  tutors: {
    title: 'Duyệt yêu cầu gia sư', noun: 'yêu cầu', action: 'yêu cầu gia sư',
    description: 'Xem thông tin và duyệt các yêu cầu đăng ký làm gia sư.',
    search: 'Tìm theo tên, chuyên môn, mã...', filter: 'Hình thức', filterKey: 'format',
    columns: [['title', 'Ứng viên'], ['category', 'Chuyên môn & hình thức'], ['description', 'Giới thiệu'], ['status', 'Trạng thái']],
  },
}

export function catalogPresentation(kind) {
  return presentations[kind] ?? presentations.library
}

export function catalogData(record) {
  return record?.draft ?? record?.published ?? {}
}

export function catalogFilterValue(kind, record) {
  const presentation = catalogPresentation(kind)
  const data = catalogData(record)
  // Reading now filters by level; retain the older collection label as a
  // compatibility fallback for existing draft/sample records without level.
  return kind === 'reading'
    ? (data.level ? `TOPIK ${data.level}` : (data.collectionTitle || ''))
    : (data[presentation.filterKey] || '')
}

export function catalogFilterOptions(kind, records) {
  return [...new Set(records.map(record => catalogFilterValue(kind, record)).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'vi'))
}

export function catalogSortValue(kind, column, record) {
  const data = catalogData(record)
  if (column === 'id') return record.id ?? ''
  if (column === 'sound') return data.hangul ?? ''
  if (column === 'title') return data.title ?? data.name ?? data.hangul ?? ''
  if (column === 'level') return Number(data.level ?? 0)
  if (column === 'group' || column === 'category' || column === 'topic') return data.group ?? data.category ?? data.collectionTitle ?? ''
  if (column === 'order') return Number(data.displayOrder ?? 0)
  if (column === 'content') return (data.soundCodes?.length ?? data.questions?.length ?? data.description?.length ?? 0)
  return ''
}

export function sortCatalogItems(kind, records, sort) {
  if (!sort?.column) return records
  const direction = sort.direction === 'desc' ? -1 : 1
  return [...records].sort((left, right) => String(catalogSortValue(kind, sort.column, left)).localeCompare(String(catalogSortValue(kind, sort.column, right)), 'vi', { numeric: true }) * direction)
}
