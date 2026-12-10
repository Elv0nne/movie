<template>
  <router-link :to="`/phim/${movie.slug}`" class="anime-card">
    <div class="anime-poster-wrapper">
      <img
        :src="posterSrc"
        :alt="movie.name"
        loading="lazy"
        @error="onImgError"
      />
      <span v-if="movie.episode_current" class="ep-badge">
        {{ movie.episode_current }}
      </span>
      <span v-if="movie.quality || movie.lang" class="quality-badge">
        {{ movie.quality || shortLang }}
      </span>
      <div class="play-overlay">
        <div class="play-button">
          <span class="material-icons">play_arrow</span>
        </div>
      </div>
    </div>
    <div class="anime-details">
      <h3 class="anime-title" :title="movie.name">{{ movie.name }}</h3>
      <div class="anime-meta">
        <span class="anime-type">{{ typeLabel }}</span>
        <span v-if="movie.time" class="anime-duration">• {{ movie.time }}</span>
        <span v-if="movie.year" class="anime-year">{{ movie.year }}</span>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { computed, ref } from 'vue'
import { formatTypeLabel, resolveImageUrl } from '../api/kkphim'

const props = defineProps({
  movie: {
    type: Object,
    required: true
  },
  cdnDomain: {
    type: String,
    default: 'https://phimimg.com'
  }
})

const fallbackUsed = ref(false)
const placeholderSvg =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="400"><rect width="100%" height="100%" fill="#23232e"/><text x="50%" y="50%" fill="#64748b" font-family="sans-serif" font-size="16" text-anchor="middle">No Poster</text></svg>'
  )

const posterSrc = computed(() => {
  if (fallbackUsed.value) return placeholderSvg
  const raw = props.movie.poster_url || props.movie.thumb_url
  return resolveImageUrl(raw, props.cdnDomain) || placeholderSvg
})

const typeLabel = computed(() => formatTypeLabel(props.movie.type))

const shortLang = computed(() => {
  const l = (props.movie.lang || '').toLowerCase()
  if (l.includes('thuyết minh')) return 'TM'
  if (l.includes('lồng tiếng')) return 'LT'
  if (l.includes('vietsub')) return 'VS'
  return ''
})

function onImgError() {
  fallbackUsed.value = true
}
</script>
