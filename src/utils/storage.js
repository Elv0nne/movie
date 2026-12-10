const FAVORITES_KEY = 'movie47_favorites'
const HISTORY_KEY = 'movie47_history'
const COMMENTS_KEY = 'movie47_comments'

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function safeSave(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore quota errors
  }
}

export function getFavorites() {
  return safeParse(FAVORITES_KEY, [])
}

export function isFavorite(slug) {
  return getFavorites().some((m) => m.slug === slug)
}

export function toggleFavorite(movie) {
  const list = getFavorites()
  const idx = list.findIndex((m) => m.slug === movie.slug)
  if (idx >= 0) {
    list.splice(idx, 1)
    safeSave(FAVORITES_KEY, list)
    return false
  }
  list.unshift({
    slug: movie.slug,
    name: movie.name,
    origin_name: movie.origin_name || '',
    thumb_url: movie.thumb_url || movie.poster_url || '',
    poster_url: movie.poster_url || movie.thumb_url || '',
    year: movie.year || '',
    quality: movie.quality || '',
    episode_current: movie.episode_current || '',
    type: movie.type || ''
  })
  safeSave(FAVORITES_KEY, list.slice(0, 100))
  return true
}

export function getWatchHistory() {
  return safeParse(HISTORY_KEY, [])
}

export function addWatchHistory(movie, episodeSlug = '', episodeName = '') {
  if (!movie || !movie.slug) return
  const list = getWatchHistory().filter((m) => m.slug !== movie.slug)
  list.unshift({
    slug: movie.slug,
    name: movie.name,
    origin_name: movie.origin_name || '',
    thumb_url: movie.thumb_url || movie.poster_url || '',
    poster_url: movie.poster_url || movie.thumb_url || '',
    year: movie.year || '',
    episodeSlug,
    episodeName,
    watchedAt: new Date().toISOString()
  })
  safeSave(HISTORY_KEY, list.slice(0, 60))
}

export function clearWatchHistory() {
  safeSave(HISTORY_KEY, [])
}

export function getComments(slug = null) {
  const all = safeParse(COMMENTS_KEY, [
    {
      id: 'seed-1',
      slug: '',
      movieName: 'KKPhim Player',
      author: 'Minh Khôi',
      text: 'Giao diện tối rất mượt, xem phim HD không giật lag!',
      createdAt: new Date(Date.now() - 1800 * 1000).toISOString()
    },
    {
      id: 'seed-2',
      slug: '',
      movieName: 'Cập nhật mới',
      author: 'Bảo Ngọc',
      text: 'Có đủ Vietsub lẫn Thuyết Minh và Lồng Tiếng luôn, quá tiện.',
      createdAt: new Date(Date.now() - 5400 * 1000).toISOString()
    }
  ])
  if (!slug) return all.slice(0, 8)
  return all.filter((c) => c.slug === slug)
}

export function addComment({ slug, movieName, author, text }) {
  const list = safeParse(COMMENTS_KEY, [])
  const item = {
    id: `c-${Date.now()}`,
    slug,
    movieName,
    author: (author || 'Khách').trim() || 'Khách',
    text: text.trim(),
    createdAt: new Date().toISOString()
  }
  list.unshift(item)
  safeSave(COMMENTS_KEY, list.slice(0, 100))
  return item
}
