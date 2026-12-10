<template>
  <header class="q-header">
    <div class="YL__toolbar-blur">
      <div class="header-left">
        <button
          class="icon-btn"
          type="button"
          aria-label="Menu"
          @click="$emit('toggle-drawer')"
        >
          <span class="material-icons">menu</span>
        </button>

        <router-link to="/" class="brand-btn" @click="closeSearch">
          <span class="brand-play-icon" aria-hidden="true">
            <svg viewBox="0 0 28 20" width="28" height="20" fill="currentColor">
              <path
                d="M27.4 3.1a3.5 3.5 0 0 0-2.5-2.5C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5c.6-2.2.6-6.9.6-6.9s0-4.7-.6-6.9zM11.2 14.3V5.7L18.5 10l-7.3 4.3z"
              />
            </svg>
          </span>
          <span>Movie47</span>
        </router-link>
      </div>

      <form class="YL__toolbar-input-container" @submit.prevent="submitSearch">
        <div class="search-input-wrap">
          <input
            v-model="query"
            type="text"
            placeholder="Tìm kiếm phim..."
            aria-label="Tìm kiếm phim"
            @focus="onFocus"
          />
          <button
            v-if="query"
            type="button"
            class="search-clear-btn"
            aria-label="Xóa từ khóa"
            @click="clearQuery"
          >
            <span class="material-icons" style="font-size: 18px">close</span>
          </button>
        </div>
        <button
          type="submit"
          class="YL__toolbar-input-btn"
          :disabled="!query.trim()"
          aria-label="Tìm kiếm"
        >
          <span class="material-icons" style="font-size: 20px">search</span>
        </button>
      </form>

      <div class="header-right">
        <router-link
          to="/filter"
          class="icon-btn"
          title="Lọc phim nâng cao"
          aria-label="Lọc phim"
        >
          <span class="material-icons">tune</span>
        </router-link>
        <router-link
          to="/profile"
          class="icon-btn primary-icon"
          title="Tủ phim & Lịch sử xem"
          aria-label="Tủ phim"
        >
          <span class="material-icons">bookmarks</span>
        </router-link>
      </div>
    </div>

    <!-- Live Search Overlay (matches Anime47 live-search-overlay) -->
    <div
      v-if="showOverlay && query.trim().length >= 2"
      class="live-search-overlay"
      @click.self="closeSearch"
    >
      <div class="live-search-container">
        <div class="live-search-header">
          <div>
            <strong>Kết quả tìm kiếm cho:</strong>
            <span style="color: var(--cyan); margin-left: 6px">{{ query }}</span>
          </div>
          <div style="display: flex; gap: 10px; align-items: center">
            <button
              v-if="results.length"
              type="button"
              class="cta-blue-btn"
              @click="submitSearch"
            >
              Xem tất cả kết quả
            </button>
            <button
              type="button"
              class="icon-btn"
              style="color: #fff"
              @click="closeSearch"
            >
              <span class="material-icons">close</span>
            </button>
          </div>
        </div>

        <div v-if="loading" class="state-box">
          <div class="spinner"></div>
          <span>Đang tìm kiếm...</span>
        </div>

        <div v-else-if="!results.length" class="state-box">
          <span class="material-icons" style="font-size: 40px">search_off</span>
          <span>Không tìm thấy phim nào phù hợp</span>
        </div>

        <div v-else class="results-grid">
          <router-link
            v-for="item in results"
            :key="item._id || item.slug"
            :to="`/phim/${item.slug}`"
            class="result-card"
            @click="closeSearch"
          >
            <div class="result-poster">
              <img
                :src="resolveImageUrl(item.poster_url || item.thumb_url, cdnDomain)"
                :alt="item.name"
                loading="lazy"
              />
            </div>
            <div class="result-info">
              <div class="result-title">{{ item.name }}</div>
              <div class="result-meta">
                <span class="result-status">{{ item.episode_current || item.quality }}</span>
                <span>{{ item.year }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { resolveImageUrl, searchMovies } from '../api/kkphim'

defineEmits(['toggle-drawer'])

const router = useRouter()
const query = ref('')
const showOverlay = ref(false)
const loading = ref(false)
const results = ref([])
const cdnDomain = ref('https://phimimg.com')

let timer = null

watch(query, (val) => {
  clearTimeout(timer)
  const trimmed = val.trim()
  if (trimmed.length < 2) {
    results.value = []
    loading.value = false
    return
  }
  showOverlay.value = true
  loading.value = true
  timer = setTimeout(async () => {
    try {
      const res = await searchMovies(trimmed, { limit: 16 })
      results.value = res?.data?.items || []
      if (res?.data?.APP_DOMAIN_CDN_IMAGE) {
        cdnDomain.value = res.data.APP_DOMAIN_CDN_IMAGE
      }
    } catch {
      results.value = []
    } finally {
      loading.value = false
    }
  }, 350)
})

function onFocus() {
  if (query.value.trim().length >= 2) {
    showOverlay.value = true
  }
}

function clearQuery() {
  query.value = ''
  results.value = []
  showOverlay.value = false
}

function closeSearch() {
  showOverlay.value = false
}

function submitSearch() {
  const q = query.value.trim()
  if (!q) return
  showOverlay.value = false
  router.push({ path: '/tim-kiem', query: { keyword: q } })
}
</script>
