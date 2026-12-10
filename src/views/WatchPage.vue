<template>
  <div class="main-container">
    <div v-if="loading" class="state-box" style="min-height: 400px">
      <div class="spinner"></div>
      <span>Đang tải trình phát phim...</span>
    </div>

    <div v-else-if="error" class="state-box" style="min-height: 400px">
      <span class="material-icons" style="font-size: 48px; color: #ef4444">error</span>
      <span>{{ error }}</span>
      <button type="button" class="retry-btn" @click="loadWatchData">
        <span class="material-icons">refresh</span> Thử lại
      </button>
    </div>

    <template v-else-if="movie">
      <!-- Breadcrumb -->
      <div
        style="
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 12px;
          font-size: 13px;
          color: var(--text-muted);
        "
      >
        <router-link to="/" style="color: var(--cyan)">Trang chủ</router-link>
        <span>/</span>
        <router-link :to="`/phim/${movie.slug}`" style="color: var(--cyan)">
          {{ movie.name }}
        </router-link>
        <span>/</span>
        <span style="color: #f1f5f9">{{ currentEpisode?.name || 'Đang xem' }}</span>
      </div>

      <!-- Player -->
      <div class="player-container">
        <video
          v-if="playerMode === 'hls' && currentEpisode?.link_m3u8"
          ref="videoEl"
          controls
          autoplay
          playsinline
        ></video>
        <iframe
          v-else-if="currentEpisode?.link_embed"
          :src="currentEpisode.link_embed"
          allowfullscreen
          allow="autoplay; fullscreen; picture-in-picture"
        ></iframe>
        <div v-else class="state-box" style="height: 100%">
          <span>Chưa có nguồn phát cho tập này</span>
        </div>
      </div>

      <!-- Player Controls Bar -->
      <div
        class="section-card"
        style="
          margin-top: 12px;
          padding: 12px 16px;
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        "
      >
        <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center">
          <button
            v-if="currentEpisode?.link_m3u8"
            type="button"
            class="ep-btn"
            :class="{ active: playerMode === 'hls' }"
            @click="switchPlayerMode('hls')"
          >
            HLS Player (M3U8)
          </button>
          <button
            v-if="currentEpisode?.link_embed"
            type="button"
            class="ep-btn"
            :class="{ active: playerMode === 'embed' }"
            @click="switchPlayerMode('embed')"
          >
            Embed Player
          </button>
        </div>

        <div style="display: flex; gap: 8px; align-items: center">
          <button
            type="button"
            class="ep-btn"
            :disabled="!prevEpisode"
            @click="prevEpisode && goEpisode(prevEpisode.slug)"
          >
            « Tập trước
          </button>
          <button
            type="button"
            class="ep-btn"
            :disabled="!nextEpisode"
            @click="nextEpisode && goEpisode(nextEpisode.slug)"
          >
            Tập tiếp »
          </button>
        </div>
      </div>

      <!-- Server & Episode Selector -->
      <div class="main-grid" style="margin-top: 16px">
        <div class="main-col-left">
          <section class="section-card">
            <div class="section-card-header">
              <div class="section-heading">
                <span class="material-icons" style="color: var(--cyan)">playlist_play</span>
                <h2>Danh sách tập</h2>
              </div>
              <div style="display: flex; flex-wrap: wrap; gap: 8px">
                <button
                  v-for="(srv, idx) in episodes"
                  :key="srv.server_name + idx"
                  type="button"
                  class="ep-btn"
                  :class="{ active: activeServerIdx === idx }"
                  @click="activeServerIdx = idx"
                >
                  {{ srv.server_name }}
                </button>
              </div>
            </div>

            <div class="section-card-body">
              <div class="ep-grid">
                <button
                  v-for="ep in currentServerEpisodes"
                  :key="ep.slug"
                  type="button"
                  class="ep-btn"
                  :class="{ active: currentEpisode?.slug === ep.slug }"
                  @click="goEpisode(ep.slug)"
                >
                  {{ ep.name }}
                </button>
              </div>
            </div>
          </section>

          <section class="section-card">
            <div class="section-card-header">
              <div class="section-heading">
                <span class="material-icons" style="color: #a5b4fc">info</span>
                <h2>{{ movie.name }}</h2>
              </div>
            </div>
            <div class="section-card-body">
              <p style="margin: 0 0 8px; color: var(--text-muted); font-size: 13.5px">
                {{ movie.origin_name }} ({{ movie.year }}) • {{ movie.quality }} • {{ movie.lang }}
              </p>
              <div
                style="font-size: 14px; line-height: 1.6; color: var(--text-slate)"
                v-html="movie.content"
              ></div>
            </div>
          </section>
        </div>

        <aside class="main-col-right">
          <section class="section-card">
            <div class="section-card-header">
              <div class="section-heading">
                <span class="material-icons" style="color: var(--gold)">recommend</span>
                <h3 style="font-size: 1.05rem">Có thể bạn thích</h3>
              </div>
            </div>
            <div class="top-ten-list">
              <router-link
                v-for="item in relatedMovies"
                :key="item._id || item.slug"
                :to="`/phim/${item.slug}`"
                class="top-ten-item"
              >
                <img
                  class="top-ten-thumb"
                  :src="resolveImageUrl(item.poster_url || item.thumb_url)"
                  :alt="item.name"
                  loading="lazy"
                />
                <div class="top-ten-info">
                  <div class="top-ten-name">{{ item.name }}</div>
                  <div class="top-ten-sub">
                    <span>{{ item.episode_current || item.quality }}</span>
                    <span v-if="item.year">• {{ item.year }}</span>
                  </div>
                </div>
              </router-link>
            </div>
          </section>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup>
import Hls from 'hls.js'
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getMovieDetail, getMoviesList, resolveImageUrl } from '../api/kkphim'
import { addWatchHistory } from '../utils/storage'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')
const movie = ref(null)
const episodes = ref([])
const relatedMovies = ref([])
const activeServerIdx = ref(0)
const playerMode = ref('hls')
const videoEl = ref(null)

let hlsInstance = null

const currentServerEpisodes = computed(
  () => episodes.value?.[activeServerIdx.value]?.server_data || []
)

const currentEpIndex = computed(() => {
  const epSlug = route.params.ep
  if (!epSlug) return 0
  const idx = currentServerEpisodes.value.findIndex((e) => e.slug === epSlug)
  return idx >= 0 ? idx : 0
})

const currentEpisode = computed(
  () => currentServerEpisodes.value[currentEpIndex.value] || null
)

const prevEpisode = computed(() =>
  currentEpIndex.value > 0
    ? currentServerEpisodes.value[currentEpIndex.value - 1]
    : null
)

const nextEpisode = computed(() =>
  currentEpIndex.value < currentServerEpisodes.value.length - 1
    ? currentServerEpisodes.value[currentEpIndex.value + 1]
    : null
)

function destroyHls() {
  if (hlsInstance) {
    hlsInstance.destroy()
    hlsInstance = null
  }
}

async function initPlayer() {
  destroyHls()
  await nextTick()
  const ep = currentEpisode.value
  if (!ep) return

  if (playerMode.value === 'hls' && ep.link_m3u8 && videoEl.value) {
    if (Hls.isSupported()) {
      hlsInstance = new Hls()
      hlsInstance.loadSource(ep.link_m3u8)
      hlsInstance.attachMedia(videoEl.value)
    } else if (videoEl.value.canPlayType('application/vnd.apple.mpegurl')) {
      videoEl.value.src = ep.link_m3u8
    } else if (ep.link_embed) {
      playerMode.value = 'embed'
    }
  } else if (!ep.link_m3u8 && ep.link_embed) {
    playerMode.value = 'embed'
  }
}

function switchPlayerMode(mode) {
  playerMode.value = mode
  initPlayer()
}

function goEpisode(epSlug) {
  router.push({
    path: `/xem/${movie.value.slug}/${epSlug}`,
    query: { server: activeServerIdx.value }
  })
}

async function loadWatchData() {
  const slug = route.params.slug
  if (!slug) return
  loading.value = true
  error.value = ''
  try {
    const res = await getMovieDetail(slug)
    if (!res?.movie) throw new Error('Không tìm thấy phim')
    movie.value = res.movie
    episodes.value = res.episodes || []

    const srvParam = Number(route.query.server)
    if (!Number.isNaN(srvParam) && srvParam >= 0 && srvParam < episodes.value.length) {
      activeServerIdx.value = srvParam
    } else {
      activeServerIdx.value = 0
    }

    const ep = currentEpisode.value
    if (ep) {
      document.title = `Xem ${res.movie.name} - ${ep.name} - Movie47`
      addWatchHistory(res.movie, ep.slug, ep.name)
    }

    const catSlug = res.movie.category?.[0]?.slug
    getMoviesList(catSlug ? '' : 'phim-bo', {
      page: 1,
      limit: 8,
      category: catSlug || ''
    })
      .then((r) => {
        relatedMovies.value = (r?.data?.items || []).filter((m) => m.slug !== slug).slice(0, 7)
      })
      .catch(() => {})
  } catch (err) {
    error.value = err.message || 'Lỗi tải phim'
  } finally {
    loading.value = false
    initPlayer()
  }
}

watch(
  () => [route.params.slug, route.params.ep],
  ([newSlug], [oldSlug]) => {
    if (newSlug !== oldSlug) {
      loadWatchData()
    } else {
      const ep = currentEpisode.value
      if (movie.value && ep) {
        addWatchHistory(movie.value, ep.slug, ep.name)
      }
      initPlayer()
    }
  }
)

watch(activeServerIdx, () => {
  initPlayer()
})

onMounted(loadWatchData)
onUnmounted(destroyHls)
</script>
