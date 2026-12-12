const episodes = [
  {
    channel: 'Talk To Me In Korean',
    title: 'Luyện nghe cùng Iyagi',
    description: 'Giới thiệu loạt hội thoại luyện nghe tiếng Hàn về những chủ đề đời thường.',
    videoId: 'uNHfC7pbcbU',
  },
  {
    channel: 'Korean with Miss Vicky',
    title: 'Podcast tập 4 · Giáo viên ở Hàn Quốc',
    description: 'Luyện nghe qua một tập podcast về nghề giáo viên ở Hàn Quốc.',
    videoId: 'wfZb84g6Fzw',
  },
  {
    channel: 'GO! Billy Korean',
    title: 'Học bảng chữ cái Hangul',
    description: 'Bài học tổng hợp về cách đọc và ghép các chữ cái tiếng Hàn.',
    videoId: 's5aobqyEaMQ',
  },
  {
    channel: 'KoreanClass101',
    title: 'Luyện nghe cho người mới bắt đầu',
    description: 'Thực hành nghe hiểu tiếng Hàn qua các tình huống cơ bản.',
    videoId: 'MKuFdRTkwqo',
  },
].map(episode => ({
  ...episode,
  platform: 'YouTube',
  url: 'https://www.youtube.com/watch?v=' + episode.videoId,
}))

episodes.push({
  channel: 'SpongeMind',
  title: 'SpongeMind Podcast',
  description: 'Podcast song ngữ Hàn–Anh về cách học ngoại ngữ và trải nghiệm của người học.',
  platform: 'Apple Podcasts',
  url: 'https://podcasts.apple.com/us/podcast/spongemind-podcast/id1054603657',
})

function searchText(value) {
  return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('đ', 'd')
}

export function findEpisodes(query, order, items = episodes) {
  const keyword = searchText(query.trim())
  const results = items.filter(({ channel, title, description, platform }) =>
    searchText([channel, title, description, platform].join(' ')).includes(keyword),
  )

  if (order === 'channel') {
    results.sort((first, second) => first.channel.localeCompare(second.channel, 'vi'))
  }

  return results
}
