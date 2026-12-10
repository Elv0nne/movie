<template>
  <div class="main-container">
    <!-- ==================== HERO CAROUSEL ==================== -->
    <section class="hero-section">
      <template v-if="heroLoading">
        <div class="state-box" style="height: 100%">
          <div class="spinner"></div>
          <span>Đang tải phim nổi bật...</span>
        </div>
      </template>

      <template v-else-if="heroError">
        <div class="state-box" style="height: 100%">
          <span class="material-icons" style="font-size: 40px; color: #ef4444">error</span>
          <span>{{ heroError }}</span>
          <button type="button" class="retry-btn" @click="loadHeroAndTrending">
            <span class="material-icons">refresh</span> Thử lại
          </button>
        </div>
      </template>

      <template v-else-if="activeHero">
        <div
          class="hero-slide-bg"
          :style="{
            backgroundImage: `url(${resolveImageUrl(
              activeHero.thumb_url || activeHero.poster_url,
              cdnDomain
            )})`
          }"
        ></div>
        <div class="hero-gradient-overlay"></div>

        <div class="hero-content">
          <div class="hero-info">
            <div class="hero-badges">
              <span v-if="activeHero.quality" class="badge-pill cyan">
                {{ activeHero.quality }}
              </span>
              <span v-if="activeHero.episode_current" class="badge-pill indigo">
                {{ activeHero.episode_current }}
              </span>
              <span v-if="activeHero.lang" class="badge-pill">
                {{ activeHero.lang }}
              </span>
              <span v-if="activeHero.year" class="badge-pill gold">
                {{ activeHero.year }}
              </span>
            </div>

            <h1 class="hero-title">{{ activeHero.name }}</h1>
            <p v-if="activeHero.origin_name" class="hero-subtitle">
              {{ activeHero.origin_name }}
            </p>

            <div class="hero-actions">
              <router-link :to="`/xem/${activeHero.slug}`" class="btn-primary-cta">
                <span class="material-icons">play_arrow</span>
                <span>Xem ngay</span>
              </router-link>
              <router-link :to="`/phim/${activeHero.slug}`" class="btn-glass-cta">
                <span class="material-icons">info_outline</span>
                <span>Chi tiết</span>
              </router-link>
            </div>
          </div>

          <div class="carousel-thumbnails">
            <button
              v-for="(item, idx) in heroMovies"
              :key="item._id || item.slug"
              type="button"
              class="hero-thumb"
              :class="{ active: idx === heroIndex }"
              :title="item.name"
              @click="heroIndex = idx"
            >
              <img
                :src="resolveImageUrl(item.poster_url || item.thumb_url, cdnDomain)"
                :alt="item.name"
              />
            </button>
          </div>
        </div>
      </template>
    </section>

    <!-- ==================== TRENDING CAROUSEL ==================== -->
    <section class="trending-section">
      <div class="trending-header">
        <div class="trending-title-wrap">
          <span class="material-icons" style="color: var(--cyan)">local_fire_department</span>
          <h2>Thịnh hành hôm nay</h2>
        </div>
        <router-link to="/filter" class="view-more-btn">
          <span>Tất cả</span>
          <span class="material-icons" style="font-size: 18px">chevron_right</span>
        </router-link>
      </div>

      <div v-if="trendingLoading" class="state-box" style="min-height: 180px">
        <div class="spinner"></div>
      </div>

      <div v-else-if="trendingError" class="state-box" style="min-height: 180px">
        <span>{{ trendingError }}</span>
        <button type="button" class="retry-btn" @click="loadHeroAndTrending">
          <span class="material-icons">refresh</span> Thử lại
        </button>
      </div>

      <div v-else class="trending-scroll">
        <router-link
          v-for="(item, idx) in trendingMovies"
          :key="item._id || item.slug"
          :to="`/phim/${item.slug}`"
          class="trending-item"
        >
          <span class="trending-rank">#{{ idx + 1 }}</span>
          <div class="anime-poster-wrapper">
            <img
              :src="resolveImageUrl(item.poster_url || item.thumb_url, cdnDomain)"
              :alt="item.name"
              loading="lazy"
            />
            <span v-if="item.episode_current" class="ep-badge" style="left: auto; right: 8px">
              {{ item.episode_current }}
            </span>
          </div>
          <div class="anime-details" style="min-height: 58px; padding: 8px 10px">
            <div class="anime-title" style="font-size: 0.8rem; margin-bottom: 4px">
              {{ item.name }}
            </div>
            <div class="anime-meta">
              <span class="anime-type">{{ formatTypeLabel(item.type) }}</span>
              <span class="anime-year">{{ item.year }}</span>
            </div>
          </div>
        </router-link>
      </div>
    </section>

    <!-- ==================== TWO-COLUMN MAIN GRID ==================== -->
    <div class="main-grid">
      <!-- LEFT 9/12 COLUMN -->
      <div class="main-col-left">
        <!-- 1. Latest Episodes / New Updates -->
        <section class="section-card latest-episode-section">
          <div class="section-card-header" style="padding: 0 16px">
            <div class="episode-tabs">
              <button
                v-for="tab in latestTabs"
                :key="tab.key"
                type="button"
                class="episode-tab"
                :class="{ active: activeLatestTab === tab.key }"
                @click="switchLatestTab(tab.key)"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>

          <div class="section-card-body">
            <div v-if="latestLoading" class="state-box">
              <div class="spinner"></div>
              <span>Đang tải phim mới cập nhật...</span>
            </div>

            <div v-else-if="latestError" class="state-box">
              <span class="material-icons" style="font-size: 44px; color: #ef4444">error</span>
              <span>Không thể tải danh sách phim mới</span>
              <button type="button" class="retry-btn" @click="loadLatestTab(activeLatestTab)">
                <span class="material-icons">refresh</span> Thử lại
              </button>
            </div>

            <div v-else class="movie-grid">
              <MovieCard
                v-for="movie in latestMovies"
                :key="movie._id || movie.slug"
                :movie="movie"
                :cdn-domain="cdnDomain"
              />
            </div>
          </div>

          <div class="view-more-bar">
            <div class="gradient-line"></div>
            <router-link :to="latestViewMorePath" class="view-more-btn">
              <span>Xem thêm</span>
              <span class="material-icons" style="font-size: 18px">chevron_right</span>
            </router-link>
          </div>
        </section>

        <!-- 2. Random Movies -->
        <section class="section-card random-posts-section">
          <div class="section-card-header">
            <div class="section-heading">
              <span class="material-icons" style="color: #a5b4fc">casino</span>
              <h2>Ngẫu nhiên</h2>
            </div>
            <button
              type="button"
              class="cta-blue-btn"
              :disabled="randomLoading"
              @click="loadRandomMovies"
            >
              <span class="material-icons" style="font-size: 18px">casino</span>
              <span>Xáo trộn</span>
            </button>
          </div>

          <div class="section-card-body">
            <div v-if="randomLoading" class="state-box">
              <div class="spinner"></div>
              <span>Đang xáo trộn phim...</span>
            </div>

            <div v-else-if="randomError" class="state-box">
              <span class="material-icons" style="font-size: 44px; color: #ef4444">error</span>
              <span>Lỗi khi tải phim ngẫu nhiên</span>
              <button type="button" class="retry-btn" @click="loadRandomMovies">
                <span class="material-icons">refresh</span> Thử lại
              </button>
            </div>

            <div v-else class="movie-grid">
              <MovieCard
                v-for="movie in randomMovies"
                :key="movie._id || movie.slug"
                :movie="movie"
                :cdn-domain="cdnDomain"
              />
            </div>
          </div>
        </section>

        <!-- 3. Phim Lẻ & Chiếu Rạp / Sắp ra mắt style -->
        <section class="section-card upcoming-posts-section">
          <div class="section-card-header">
            <div class="section-heading">
              <span class="material-icons" style="color: #a5b4fc">schedule</span>
              <h2>Phim Lẻ Mới Tuyển Chọn</h2>
            </div>
            <router-link to="/danh-sach/phim-le" class="cta-blue-btn">
              <span class="material-icons" style="font-size: 18px">read_more</span>
              <span>Xem thêm</span>
            </router-link>
          </div>

          <div class="section-card-body">
            <div v-if="singleLoading" class="state-box">
              <div class="spinner"></div>
            </div>
            <div v-else-if="singleError" class="state-box">
              <span>{{ singleError }}</span>
              <button type="button" class="retry-btn" @click="loadSingleMovies">
                <span class="material-icons">refresh</span> Thử lại
              </button>
            </div>
            <div v-else class="movie-grid">
              <MovieCard
                v-for="movie in singleMovies"
                :key="movie._id || movie.slug"
                :movie="movie"
                :cdn-domain="cdnDomain"
              />
            </div>
          </div>
        </section>
      </div>

      <!-- RIGHT 3/12 SIDEBAR COLUMN -->
      <aside class="main-col-right">
        <!-- 1. Top 10 Most Viewed -->
        <section class="section-card top-ten-section">
          <div class="top-ten-header">
            <div class="top-ten-title-row">
              <span class="material-icons">star_outline</span>
              <h3>Xem nhiều nhất</h3>
            </div>
            <div class="top-ten-tabs">
              <button
                v-for="tab in topTabs"
                :key="tab.key"
                type="button"
                class="top-ten-tab"
                :class="{ active: activeTopTab === tab.key }"
                @click="switchTopTab(tab.key)"
              >
                {{ tab.label }}
              </button>
            </div>
          </div>

          <div v-if="topLoading" class="state-box">
            <div class="spinner"></div>
          </div>

          <div v-else-if="topError" class="state-box">
            <span>Không thể tải top 10</span>
            <button type="button" class="retry-btn" @click="loadTopTab(activeTopTab)">
              <span class="material-icons">refresh</span> Thử lại
            </button>
          </div>

          <div v-else class="top-ten-list">
            <router-link
              v-for="(item, idx) in topMovies"
              :key="item._id || item.slug"
              :to="`/phim/${item.slug}`"
              class="top-ten-item"
            >
              <span class="rank-badge" :class="`rank-${idx + 1}`">{{ idx + 1 }}</span>
              <img
                class="top-ten-thumb"
                :src="resolveImageUrl(item.poster_url || item.thumb_url, cdnDomain)"
                :alt="item.name"
                loading="lazy"
              />
              <div class="top-ten-info">
                <div class="top-ten-name" :title="item.name">{{ item.name }}</div>
                <div class="top-ten-sub">
                  <span>{{ item.episode_current || item.quality }}</span>
                  <span v-if="item.year">• {{ item.year }}</span>
                </div>
              </div>
            </router-link>
          </div>
        </section>

        <!-- 2. Community / Quick Genres Card (replaces Fanpage box cleanly) -->
        <section class="section-card facebook-fanpage-section">
          <div class="section-card-header">
            <div class="section-heading">
              <span class="material-icons" style="color: #3b82f6">thumb_up</span>
              <h3 style="font-size: 1.05rem; color: #f8fafc">Khám phá nhanh</h3>
            </div>
          </div>
          <div class="section-card-body">
            <div class="chip-list">
              <router-link to="/the-loai/hanh-dong" class="chip-link">Hành Động</router-link>
              <router-link to="/the-loai/tinh-cam" class="chip-link">Tình Cảm</router-link>
              <router-link to="/the-loai/hoat-hinh" class="chip-link">Hoạt Hình</router-link>
              <router-link to="/quoc-gia/han-quoc" class="chip-link">Hàn Quốc</router-link>
              <router-link to="/quoc-gia/trung-quoc" class="chip-link">Trung Quốc</router-link>
              <router-link to="/quoc-gia/au-my" class="chip-link">Âu Mỹ</router-link>
              <router-link to="/quoc-gia/nhat-ban" class="chip-link">Nhật Bản</router-link>
              <router-link to="/nam/2025" class="chip-link">Phim 2025</router-link>
            </div>
          </div>
        </section>

        <!-- 3. New Comments -->
        <section class="section-card new-comments-section">
          <div class="section-card-header">
            <div class="section-heading">
              <span class="material-icons" style="color: #818cf8">chat_bubble_outline</span>
              <h3 class="sidebar-gradient-title">Bình luận mới</h3>
            </div>
          </div>
          <div class="section-card-body">
            <div class="comment-list">
              <div v-for="c in recentComments" :key="c.id" class="comment-item">
                <div class="comment-author">
                  <span>{{ c.author }}</span>
                  <router-link
                    v-if="c.slug"
                    :to="`/phim/${c.slug}`"
                    style="font-weight: 500; font-size: 11px; color: #94a3b8"
                  >
                    {{ c.movieName }}
                  </router-link>
                </div>
                <div class="comment-text">{{ c.text }}</div>
              </div>
            </div>
          </div>
        </section>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import {
  formatTypeLabel,
  getHomeMovies,
  getMoviesList,
  resolveImageUrl
} from '../api/kkphim'
import MovieCard from '../components/MovieCard.vue'
import { getComments } from '../utils/storage'

const cdnDomain = ref('https://phimimg.com')

// Hero & Trending
const heroMovies = ref([])
const heroIndex = ref(0)
const heroLoading = ref(true)
const heroError = ref('')

const trendingMovies = ref([])
const trendingLoading = ref(true)
const trendingError = ref('')

const activeHero = computed(() => heroMovies.value[heroIndex.value] || null)

// Latest Tabs
const latestTabs = [
  { key: 'all', label: 'Tất cả', type: '' },
  { key: 'series', label: 'Phim Bộ', type: 'phim-bo' },
  { key: 'single', label: 'Phim Lẻ', type: 'phim-le' },
  { key: 'anime', label: 'Hoạt Hình', type: 'hoat-hinh' }
]
const activeLatestTab = ref('all')
const latestMovies = ref([])
const latestLoading = ref(true)
const latestError = ref('')

const latestViewMorePath = computed(() => {
  const found = latestTabs.find((t) => t.key === activeLatestTab.value)
  return found?.type ? `/danh-sach/${found.type}` : '/filter'
})

// Random & Single
const randomMovies = ref([])
const randomLoading = ref(true)
const randomError = ref('')

const singleMovies = ref([])
const singleLoading = ref(true)
const singleError = ref('')

// Top 10 Sidebar Tabs
const topTabs = [
  { key: 'today', label: 'Hôm nay', type: '', params: { page: 1, limit: 10 } },
  { key: 'week', label: 'Tuần', type: 'phim-bo', params: { page: 1, limit: 10 } },
  { key: 'month', label: 'Tháng', type: 'phim-le', params: { page: 1, limit: 10 } },
  { key: 'year', label: 'Năm', type: '', params: { page: 1, limit: 10, year: 2025 } }
]
const activeTopTab = ref('today')
const topMovies = ref([])
const topLoading = ref(true)
const topError = ref('')

const recentComments = ref([])
let heroTimer = null

async function loadHeroAndTrending() {
  heroLoading.value = true
  trendingLoading.value = true
  heroError.value = ''
  trendingError.value = ''
  try {
    const res = await getHomeMovies(1)
    if (res?.data?.APP_DOMAIN_CDN_IMAGE) {
      cdnDomain.value = res.data.APP_DOMAIN_CDN_IMAGE
    }
    const items = res?.data?.items || []
    heroMovies.value = items.slice(0, 6)
    trendingMovies.value = items.slice(0, 14)
  } catch (err) {
    heroError.value = err.message || 'Không thể tải dữ liệu'
    trendingError.value = err.message || 'Không thể tải dữ liệu'
  } finally {
    heroLoading.value = false
    trendingLoading.value = false
  }
}

async function loadLatestTab(key) {
  activeLatestTab.value = key
  latestLoading.value = true
  latestError.value = ''
  try {
    const tab = latestTabs.find((t) => t.key === key)
    const res = await getMoviesList(tab?.type || '', { page: 1, limit: 15 })
    latestMovies.value = (res?.data?.items || []).slice(0, 15)
  } catch (err) {
    latestError.value = err.message || 'Lỗi tải dữ liệu'
  } finally {
    latestLoading.value = false
  }
}

function switchLatestTab(key) {
  if (activeLatestTab.value !== key) {
    loadLatestTab(key)
  }
}

async function loadRandomMovies() {
  randomLoading.value = true
  randomError.value = ''
  try {
    const randomPage = Math.floor(Math.random() * 15) + 2
    const res = await getMoviesList('', { page: randomPage, limit: 10 })
    randomMovies.value = (res?.data?.items || []).slice(0, 10)
  } catch (err) {
    randomError.value = err.message || 'Lỗi tải dữ liệu'
  } finally {
    randomLoading.value = false
  }
}

async function loadSingleMovies() {
  singleLoading.value = true
  singleError.value = ''
  try {
    const res = await getMoviesList('phim-le', { page: 1, limit: 10 })
    singleMovies.value = (res?.data?.items || []).slice(0, 10)
  } catch (err) {
    singleError.value = err.message || 'Lỗi tải dữ liệu'
  } finally {
    singleLoading.value = false
  }
}

async function loadTopTab(key) {
  activeTopTab.value = key
  topLoading.value = true
  topError.value = ''
  try {
    const tab = topTabs.find((t) => t.key === key)
    const res = await getMoviesList(tab?.type || '', tab?.params || { page: 1, limit: 10 })
    topMovies.value = (res?.data?.items || []).slice(0, 10)
  } catch (err) {
    topError.value = err.message || 'Lỗi tải top 10'
  } finally {
    topLoading.value = false
  }
}

function switchTopTab(key) {
  if (activeTopTab.value !== key) {
    loadTopTab(key)
  }
}

onMounted(() => {
  recentComments.value = getComments()
  loadHeroAndTrending()
  loadLatestTab('all')
  loadRandomMovies()
  loadSingleMovies()
  loadTopTab('today')

  heroTimer = setInterval(() => {
    if (heroMovies.value.length > 1) {
      heroIndex.value = (heroIndex.value + 1) % heroMovies.value.length
    }
  }, 6500)
})

onUnmounted(() => {
  clearInterval(heroTimer)
})
</script>
