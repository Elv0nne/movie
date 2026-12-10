<template>
  <div class="main-container">
    <section class="section-card" style="margin-bottom: 16px">
      <div class="section-card-header">
        <div class="section-heading">
          <span class="material-icons" style="color: #ef4444">favorite</span>
          <h2>Tủ phim đã lưu ({{ favorites.length }})</h2>
        </div>
      </div>
      <div class="section-card-body">
        <div v-if="!favorites.length" class="state-box" style="min-height: 160px">
          <span>Bạn chưa lưu phim nào. Hãy nhấn "Lưu vào tủ phim" ở trang chi tiết phim!</span>
        </div>
        <div v-else class="movie-grid">
          <MovieCard v-for="m in favorites" :key="m.slug" :movie="m" />
        </div>
      </div>
    </section>

    <section class="section-card">
      <div class="section-card-header">
        <div class="section-heading">
          <span class="material-icons" style="color: var(--cyan)">history</span>
          <h2>Lịch sử đã xem ({{ history.length }})</h2>
        </div>
        <button
          v-if="history.length"
          type="button"
          class="retry-btn"
          style="color: #ef4444"
          @click="handleClearHistory"
        >
          Xóa lịch sử
        </button>
      </div>
      <div class="section-card-body">
        <div v-if="!history.length" class="state-box" style="min-height: 160px">
          <span>Chưa có lịch sử xem phim.</span>
        </div>
        <div v-else class="movie-grid">
          <router-link
            v-for="m in history"
            :key="m.slug"
            :to="m.episodeSlug ? `/xem/${m.slug}/${m.episodeSlug}` : `/phim/${m.slug}`"
            class="anime-card"
          >
            <div class="anime-poster-wrapper">
              <img :src="resolveImageUrl(m.poster_url || m.thumb_url)" :alt="m.name" />
              <span v-if="m.episodeName" class="ep-badge">Đã xem: {{ m.episodeName }}</span>
            </div>
            <div class="anime-details">
              <h3 class="anime-title">{{ m.name }}</h3>
              <div class="anime-meta">
                <span class="anime-year">{{ m.year }}</span>
              </div>
            </div>
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { resolveImageUrl } from '../api/kkphim'
import MovieCard from '../components/MovieCard.vue'
import { clearWatchHistory, getFavorites, getWatchHistory } from '../utils/storage'

const favorites = ref([])
const history = ref([])

function refresh() {
  favorites.value = getFavorites()
  history.value = getWatchHistory()
}

function handleClearHistory() {
  clearWatchHistory()
  refresh()
}

onMounted(() => {
  document.title = 'Tủ phim & Lịch sử - Movie47'
  refresh()
})
</script>
