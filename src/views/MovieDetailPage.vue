<template>
  <div class="main-container">
    <div v-if="loading" class="state-box" style="min-height: 400px">
      <div class="spinner"></div>
      <span>Đang tải thông tin phim...</span>
    </div>

    <div v-else-if="error" class="state-box" style="min-height: 400px">
      <span class="material-icons" style="font-size: 48px; color: #ef4444">error</span>
      <span>{{ error }}</span>
      <button type="button" class="retry-btn" @click="loadMovie">
        <span class="material-icons">refresh</span> Thử lại
      </button>
    </div>

    <template v-else-if="movie">
      <!-- Detail Hero -->
      <section class="detail-hero">
        <div
          class="detail-backdrop"
          :style="{ backgroundImage: `url(${resolveImageUrl(movie.thumb_url || movie.poster_url)})` }"
        ></div>

        <div class="detail-grid">
          <div>
            <img
              class="detail-poster"
              :src="resolveImageUrl(movie.poster_url || movie.thumb_url)"
              :alt="movie.name"
            />
          </div>

          <div style="display: flex; flex-direction: column; gap: 14px">
            <div>
              <div class="hero-badges">
                <span class="badge-pill cyan">{{ movie.quality || 'HD' }}</span>
                <span class="badge-pill indigo">{{ movie.episode_current || 'Full' }}</span>
                <span v-if="movie.lang" class="badge-pill">{{ movie.lang }}</span>
                <span v-if="movie.year" class="badge-pill gold">{{ movie.year }}</span>
                <span v-if="movie.tmdb?.vote_average" class="badge-pill gold">
                  ★ {{ Number(movie.tmdb.vote_average).toFixed(1) }} TMDB
                </span>
              </div>
              <h1 class="hero-title" style="font-size: 1.9rem">{{ movie.name }}</h1>
              <p class="hero-subtitle" style="margin-bottom: 0">{{ movie.origin_name }}</p>
            </div>

            <div class="hero-actions">
              <router-link
                v-if="firstEpisodeSlug"
                :to="`/xem/${movie.slug}/${firstEpisodeSlug}`"
                class="btn-primary-cta"
              >
                <span class="material-icons">play_arrow</span>
                <span>Xem phim ngay</span>
              </router-link>

              <button type="button" class="btn-glass-cta" @click="handleToggleFavorite">
                <span class="material-icons" :style="{ color: favorited ? '#ef4444' : '#fff' }">
                  {{ favorited ? 'favorite' : 'favorite_border' }}
                </span>
                <span>{{ favorited ? 'Đã lưu tủ phim' : 'Lưu vào tủ phim' }}</span>
              </button>

              <a
                v-if="movie.trailer_url"
                :href="movie.trailer_url"
                target="_blank"
                rel="noopener noreferrer"
                class="btn-glass-cta"
              >
                <span class="material-icons">ondemand_video</span>
                <span>Trailer</span>
              </a>
            </div>

            <!-- Metadata table -->
            <div
              style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 10px;
                font-size: 13.5px;
                color: var(--text-slate);
                background: rgba(0, 0, 0, 0.25);
                padding: 14px;
                border-radius: 10px;
              "
            >
              <div><strong>Thời lượng:</strong> {{ movie.time || 'Đang cập nhật' }}</div>
              <div><strong>Số tập:</strong> {{ movie.episode_total || 'Đang cập nhật' }}</div>
              <div>
                <strong>Đạo diễn:</strong>
                {{ movie.director?.length ? movie.director.join(', ') : 'Đang cập nhật' }}
              </div>
              <div>
                <strong>Quốc gia:</strong>
                {{ movie.country?.map((c) => c.name).join(', ') || 'Đang cập nhật' }}
              </div>
              <div style="grid-column: 1 / -1">
                <strong>Diễn viên:</strong>
                {{ movie.actor?.length ? movie.actor.join(', ') : 'Đang cập nhật' }}
              </div>
            </div>

            <!-- Categories -->
            <div v-if="movie.category?.length" class="chip-list">
              <router-link
                v-for="cat in movie.category"
                :key="cat.slug"
                :to="`/the-loai/${cat.slug}`"
                class="chip-link"
              >
                {{ cat.name }}
              </router-link>
            </div>

            <!-- Synopsis -->
            <div
              style="font-size: 14px; line-height: 1.65; color: #cbd5e1"
              v-html="movie.content || 'Nội dung đang được cập nhật...'"
            ></div>
          </div>
        </div>
      </section>

      <!-- Episodes list -->
      <section
        v-for="(server, sIdx) in episodes"
        :key="server.server_name + sIdx"
        class="section-card"
        style="margin-top: 16px"
      >
        <div class="section-card-header">
          <div class="section-heading">
            <span class="material-icons" style="color: var(--cyan)">dns</span>
            <h3>Server: {{ server.server_name }}</h3>
          </div>
        </div>
        <div class="section-card-body">
          <div class="ep-grid">
            <router-link
              v-for="ep in server.server_data"
              :key="ep.slug"
              :to="`/xem/${movie.slug}/${ep.slug}?server=${sIdx}`"
              class="ep-btn"
              style="text-align: center"
            >
              {{ ep.name }}
            </router-link>
          </div>
        </div>
      </section>

      <!-- Cast / Peoples from /v1/api/phim/{slug}/peoples -->
      <section v-if="peoples.length" class="section-card" style="margin-top: 16px">
        <div class="section-card-header">
          <div class="section-heading">
            <span class="material-icons" style="color: #a5b4fc">groups</span>
            <h3>Diễn viên & Ê-kíp</h3>
          </div>
        </div>
        <div class="section-card-body">
          <div class="trending-scroll">
            <div
              v-for="p in peoples.slice(0, 12)"
              :key="p.tmdb_people_id || p.name"
              class="trending-item"
              style="flex: 0 0 130px; padding: 8px; text-align: center"
            >
              <img
                v-if="p.profile_path"
                :src="`https://image.tmdb.org/t/p/w185${p.profile_path}`"
                :alt="p.name"
                style="width: 100%; aspect-ratio: 3/4; object-fit: cover; border-radius: 6px"
              />
              <div style="font-size: 12.5px; font-weight: 600; margin-top: 6px; color: #f1f5f9">
                {{ p.name }}
              </div>
              <div v-if="p.character" style="font-size: 11px; color: #94a3b8">
                {{ p.character }}
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Comments section -->
      <section class="section-card" style="margin-top: 16px">
        <div class="section-card-header">
          <div class="section-heading">
            <span class="material-icons" style="color: #818cf8">chat</span>
            <h3>Bình luận ({{ comments.length }})</h3>
          </div>
        </div>
        <div class="section-card-body">
          <form
            style="display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 16px"
            @submit.prevent="submitComment"
          >
            <input
              v-model="commentAuthor"
              type="text"
              placeholder="Tên của bạn"
              class="filter-select"
              style="max-width: 180px"
            />
            <input
              v-model="commentText"
              type="text"
              placeholder="Viết bình luận về phim..."
              class="filter-select"
              style="flex: 1; min-width: 220px"
            />
            <button type="submit" class="cta-blue-btn">Gửi</button>
          </form>

          <div v-if="!comments.length" style="color: var(--text-muted); font-size: 13px">
            Chưa có bình luận nào cho phim này. Hãy là người đầu tiên!
          </div>
          <div v-else class="comment-list">
            <div v-for="c in comments" :key="c.id" class="comment-item">
              <div class="comment-author">
                <span>{{ c.author }}</span>
                <span style="font-weight: 400; color: #64748b; font-size: 11px">
                  {{ new Date(c.createdAt).toLocaleString('vi-VN') }}
                </span>
              </div>
              <div class="comment-text">{{ c.text }}</div>
            </div>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { getMovieDetail, getMoviePeoples, resolveImageUrl } from '../api/kkphim'
import { addComment, getComments, isFavorite, toggleFavorite } from '../utils/storage'

const route = useRoute()
const loading = ref(true)
const error = ref('')
const movie = ref(null)
const episodes = ref([])
const peoples = ref([])
const favorited = ref(false)
const comments = ref([])
const commentAuthor = ref('')
const commentText = ref('')

const firstEpisodeSlug = computed(() => episodes.value?.[0]?.server_data?.[0]?.slug || '')

async function loadMovie() {
  const slug = route.params.slug
  if (!slug) return
  loading.value = true
  error.value = ''
  peoples.value = []
  try {
    const res = await getMovieDetail(slug)
    if (!res?.movie) {
      throw new Error('Không tìm thấy thông tin phim')
    }
    movie.value = res.movie
    episodes.value = res.episodes || []
    favorited.value = isFavorite(res.movie.slug)
    comments.value = getComments(res.movie.slug)
    document.title = `${res.movie.name} - Movie47`

    // Load cast/peoples asynchronously
    getMoviePeoples(slug)
      .then((pRes) => {
        peoples.value = pRes?.data?.peoples || []
      })
      .catch(() => {})
  } catch (err) {
    error.value = err.message || 'Lỗi tải chi tiết phim'
  } finally {
    loading.value = false
  }
}

function handleToggleFavorite() {
  if (!movie.value) return
  favorited.value = toggleFavorite(movie.value)
}

function submitComment() {
  if (!commentText.value.trim() || !movie.value) return
  const item = addComment({
    slug: movie.value.slug,
    movieName: movie.value.name,
    author: commentAuthor.value,
    text: commentText.value
  })
  comments.value.unshift(item)
  commentText.value = ''
}

watch(() => route.params.slug, loadMovie)
onMounted(loadMovie)
</script>
