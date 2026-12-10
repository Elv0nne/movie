const BASE_URL = 'https://phimapi.com'
const DEFAULT_CDN = 'https://phimimg.com'

function buildQuery(params = {}) {
  const qs = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.set(key, String(value))
    }
  })
  const str = qs.toString()
  return str ? `?${str}` : ''
}

async function fetchJson(path) {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { accept: 'application/json' }
  })
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  }
  return res.json()
}

export function resolveImageUrl(url, cdnDomain = DEFAULT_CDN) {
  if (!url) return ''
  if (/^https?:\/\//i.test(url)) return url
  const cleanBase = (cdnDomain || DEFAULT_CDN).replace(/\/+$/, '')
  const cleanPath = String(url).replace(/^\/+/, '')
  return `${cleanBase}/${cleanPath}`
}

export function formatTypeLabel(type) {
  const map = {
    series: 'Phim Bộ',
    single: 'Phim Lẻ',
    hoathinh: 'Hoạt Hình',
    tvshows: 'TV Shows',
    'phim-bo': 'Phim Bộ',
    'phim-le': 'Phim Lẻ',
    'hoat-hinh': 'Hoạt Hình',
    'tv-shows': 'TV Shows'
  }
  return map[type] || (type ? String(type).toUpperCase() : 'PHIM')
}

/**
 * Phim mới cập nhật (cũ) - /danh-sach/phim-moi-cap-nhat(-v2|-v3)
 */
export async function getLatestMovies(page = 1, version = 'v3') {
  const suffix = version === 'v2' || version === 'v3' ? `-${version}` : ''
  return fetchJson(`/danh-sach/phim-moi-cap-nhat${suffix}${buildQuery({ page })}`)
}

/**
 * Phim mới cập nhật trên trang chủ - /v1/api/home
 */
export async function getHomeMovies(page = 1) {
  return fetchJson(`/v1/api/home${buildQuery({ page })}`)
}

/**
 * Danh sách phim (v1) - /v1/api/danh-sach hoặc /v1/api/danh-sach/{type}
 */
export async function getMoviesList(type = '', params = {}) {
  const path = type ? `/v1/api/danh-sach/${encodeURIComponent(type)}` : '/v1/api/danh-sach'
  return fetchJson(`${path}${buildQuery(params)}`)
}

/**
 * Chi tiết phim theo slug (Format 1: { status, msg, movie, episodes })
 */
export async function getMovieDetail(slug) {
  return fetchJson(`/phim/${encodeURIComponent(slug)}`)
}

/**
 * Chi tiết phim theo slug (v1 Format 2: { status, message, data: { item } })
 */
export async function getMovieDetailV1(slug) {
  return fetchJson(`/v1/api/phim/${encodeURIComponent(slug)}`)
}

/**
 * Chi tiết phim theo _id
 */
export async function getMovieById(id) {
  return fetchJson(`/phim/id/${encodeURIComponent(id)}`)
}

/**
 * Chi tiết phim theo TMDB
 */
export async function getMovieByTmdb(type, id) {
  return fetchJson(`/tmdb/${encodeURIComponent(type)}/${encodeURIComponent(id)}`)
}

/**
 * Chi tiết phim theo IMDB
 */
export async function getMovieByImdb(id) {
  return fetchJson(`/imdb/title/${encodeURIComponent(id)}`)
}

/**
 * Hình ảnh của phim
 */
export async function getMovieImages(slug) {
  return fetchJson(`/v1/api/phim/${encodeURIComponent(slug)}/images`)
}

/**
 * Diễn viên & ê-kíp của phim
 */
export async function getMoviePeoples(slug) {
  return fetchJson(`/v1/api/phim/${encodeURIComponent(slug)}/peoples`)
}

/**
 * Từ khóa của phim
 */
export async function getMovieKeywords(slug) {
  return fetchJson(`/v1/api/phim/${encodeURIComponent(slug)}/keywords`)
}

/**
 * Danh sách thể loại
 */
export async function getCategories() {
  return fetchJson('/the-loai')
}

/**
 * Phim theo thể loại
 */
export async function getMoviesByCategory(slug, params = {}) {
  return fetchJson(`/v1/api/the-loai/${encodeURIComponent(slug)}${buildQuery(params)}`)
}

/**
 * Danh sách quốc gia
 */
export async function getCountries() {
  return fetchJson('/quoc-gia')
}

/**
 * Phim theo quốc gia
 */
export async function getMoviesByCountry(slug, params = {}) {
  return fetchJson(`/v1/api/quoc-gia/${encodeURIComponent(slug)}${buildQuery(params)}`)
}

/**
 * Danh sách năm phát hành (từ năm hiện tại về 1911)
 */
export async function getYears() {
  return fetchJson('/nam-phat-hanh')
}

/**
 * Phim theo năm phát hành
 */
export async function getMoviesByYear(year, params = {}) {
  return fetchJson(`/v1/api/nam/${encodeURIComponent(year)}${buildQuery(params)}`)
}

/**
 * Tìm kiếm phim theo từ khóa
 */
export async function searchMovies(keyword, params = {}) {
  return fetchJson(`/v1/api/tim-kiem${buildQuery({ keyword, ...params })}`)
}
