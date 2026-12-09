const books = [
  {
    title: 'Tiếng Hàn Tổng Hợp Dành Cho Người Việt Nam · Sơ Cấp 1',
    publisher: 'MCBooks',
    seller: 'FAHASA',
    url: 'https://www.fahasa.com/tieng-han-tong-hop-danh-cho-nguoi-viet-nam-so-cap-1-tai-ban-2025.html',
  },
  {
    title: 'Tiếng Hàn Tổng Hợp Dành Cho Người Việt Nam · Bộ sách bài tập',
    publisher: 'MCBooks',
    seller: 'FAHASA',
    url: 'https://www.fahasa.com/combo-sach-tieng-han-tong-hop-danh-cho-nguoi-viet-nam-sach-bai-tap-bo-6-cuon.html',
  },
  {
    title: 'Easy Korean Reading for Beginners',
    publisher: 'Talk To Me In Korean',
    seller: 'TTMIK Books',
    url: 'https://store.talktomeinkorean.com/products/easy-korean-reading-for-beginners',
  },
  {
    title: 'My First 500 Korean Words · Book 1 + Book 2',
    publisher: 'Talk To Me In Korean',
    seller: 'TTMIK Books',
    url: 'https://store.talktomeinkorean.com/products/my-first-500-korean-words-book-1-book-2',
  },
  {
    title: 'Beginner Textbooks · Levels 1–3',
    publisher: 'Talk To Me In Korean',
    seller: 'TTMIK Books',
    url: 'https://store.talktomeinkorean.com/products/beginner-textbooks-levels-1-3',
  },
  {
    title: '50-day Study Package for Beginners',
    publisher: 'Talk To Me In Korean',
    seller: 'TTMIK Books',
    url: 'https://store.talktomeinkorean.com/products/50-day-study-package-for-beginners-1',
  },
]

function searchText(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

export function findBooks(query, items = books) {
  const keyword = searchText(query.trim())
  return items.filter(({ title, publisher, seller }) =>
    [title, publisher, seller].some(value => searchText(value).includes(keyword)),
  )
}
