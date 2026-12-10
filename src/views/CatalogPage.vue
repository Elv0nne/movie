<template>
  <div class="main-container">
    <div class="section-card" style="margin-bottom: 16px">
      <div class="section-card-header">
        <div class="section-heading">
          <span class="material-icons" style="color: var(--cyan)">movie_filter</span>
          <h2>{{ pageTitle }}</h2>
        </div>
        <span v-if="pagination.totalItems" style="font-size: 13px; color: var(--text-muted)">
          Tổng {{ pagination.totalItems }} phim
        </span>
      </div>
    </div>

    <!-- Filter Bar (uses KKPhim shared query params) -->
    <div class="filter-bar">
      <select v-model="filters.type" class="filter-select" @change="applyFilters">
        <option value="">Tất cả loại phim</option>
        <option value="phim-bo">Phim Bộ</option>
        <option value="phim-le">Phim Lẻ</option>
        <option value="hoat-hinh">Hoạt Hình</option>
        <option value="tv-shows">TV Shows</option>
      </select>

      <select v-model="filters.category" class="filter-select" @change="applyFilters">
        <option value="">Tất cả thể loại</option>
        <option v-for="c in categories" :key="c.slug" :value="c.slug">
          {{ c.name }}
        </option>
      </select>

      <select v-model="filters.country" class="filter-select" @change="applyFilters">
        <option value="">Tất cả quốc gia</option>
        <option v-for="c in countries" :key="c.slug" :value="c.slug">
          {{ c.name }}
        </option>
      </select>

      <select v-model="filters.year" class="filter-select" @change="applyFilters">
        <option value="">Tất cả năm</option>
        <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
      </select>

      <select v-model="filters.sort_lang" class="filter-select" @change="applyFilters">
        <option value="">Tất cả ngôn ngữ</option>
        <option value="vietsub">Vietsub</option>
        <option value="thuyet-minh">Thuyết Minh</option>
        <option value="long-tieng">Lồng Tiếng</option>
      </select>

      <select v-model="filters.sort_field" class="filter-select" @change="applyFilters">
        <option value="modified.time">Mới cập nhật</option>
        <option value="year">Năm phát hành</option>
        <option value="_id">Mới thêm</option>
      </select>
    </div>

    <div class="section-card">
      <div class="section-card-body">
        <div v-if="loading" class="state-box">
          <div class="spinner"></div>
          <span>Đang tải danh sách phim...</span>
        </div>

        <div v-else-if="error" class="state-box">
          <span class="material-icons" style="font-size: 44px; color: #ef4444">error</span>
          <span>{{ error }}</span>
          <button type="button" class="retry-btn" @click="loadMovies">
            <span class="material-icons">refresh</span> Thử lại
          </button>
        </div>

        <div v-else-if="!movies.length" class="state-box">
          <span class="material-icons" style="font-size: 44px">movie_off</span>
          <span>Không tìm thấy phim phù hợp với bộ lọc</span>
        </div>

        <div v-else class="movie-grid">
          <MovieCard
            v-for="m in movies"
            :key="m._id || m.slug"
            :movie="m"
            :cdn-domain="cdnDomain"
          />
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="pagination-bar">
          <button
            type="button"
            class="page-btn"
            :disabled="currentPage <= 1"
            @click="goPage(currentPage - 1)"
          >
            « Trước
          </button>
          <button
            v-for="p in visiblePages"
            :key="p"
            type="button"
            class="page-btn"
            :class="{ active: p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            type="button"
            class="page-btn"
            :disabled="currentPage >= totalPages"
            @click="goPage(currentPage + 1)"
          >
            Sau »
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  getCategories,
  getCountries,
  getMoviesByCategory,
  getMoviesByCountry,
  getMoviesByYear,
  getMoviesList,
  getYears,
  searchMovies
} from '../api/kkphim'
import MovieCard from '../components/MovieCard.vue'

const route = useRoute()
const router = useRouter()

const loading = ref(true)
const error = ref('')
const movies = ref([])
const cdnDomain = ref('https://phimimg.com')
const pagination = ref({ totalItems: 0, totalItemsPerPage: 24, currentPage: 1 })

const categories = ref([])
const countries = ref([])
const years = ref([2026, 2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018])

const filters = reactive({
  type: '',
  category: '',
  country: '',
  year: '',
  sort_lang: '',
  sort_field: 'modified.time',
  sort_type: 'desc'
})

const currentPage = computed(() => Number(route.query.page) || 1)
const totalPages = computed(() => {
  const total = pagination.value.totalItems || 0
  const per = pagination.value.totalItemsPerPage || 24
  return Math.max(1, Math.ceil(total / per))
})

const visiblePages = computed(() => {
  const total = totalPages.value
  const cur = currentPage.value
  const start = Math.max(1, cur - 2)
  const end = Math.min(total, cur + 2)
  const arr = []
  for (let i = start; i <= end; i++) arr.push(i)
  return arr
})

const pageTitle = computed(() => {
  if (route.path.startsWith('/tim-kiem')) {
    return `Tìm kiếm: "${route.query.keyword || ''}"`
  }
  if (route.params.type) {
    const map = {
      'phim-bo': 'Phim Bộ',
      'phim-le': 'Phim Lẻ',
      'hoat-hinh': 'Hoạt Hình',
      'tv-shows': 'TV Shows'
    }
    return map[route.params.type] || route.params.type
  }
  if (route.path.startsWith('/the-loai/')) {
    const found = categories.value.find((c) => c.slug === route.params.slug)
    return `Thể loại: ${found?.name || route.params.slug}`
  }
  if (route.path.startsWith('/quoc-gia/')) {
    const found = countries.value.find((c) => c.slug === route.params.slug)
    return `Quốc gia: ${found?.name || route.params.slug}`
  }
  if (route.path.startsWith('/nam/')) {
    return `Phim năm ${route.params.year}`
  }
  return 'Lọc & Khám phá phim'
})

function syncFiltersFromRoute() {
  filters.type = route.params.type || route.query.type || ''
  filters.category = route.path.startsWith('/the-loai/')
    ? route.params.slug || ''
    : route.query.category || ''
  filters.country = route.path.startsWith('/quoc-gia/')
    ? route.params.slug || ''
    : route.query.country || ''
  filters.year = route.path.startsWith('/nam/')
    ? route.params.year || ''
    : route.query.year || ''
  filters.sort_lang = route.query.sort_lang || ''
  filters.sort_field = route.query.sort_field || 'modified.time'
}

async function loadMovies() {
  loading.value = true
  error.value = ''
  try {
    const commonParams = {
      page: currentPage.value,
      limit: 25,
      category: filters.category || undefined,
      country: filters.country || undefined,
      year: filters.year || undefined,
      sort_lang: filters.sort_lang || undefined,
      sort_field: filters.sort_field || 'modified.time',
      sort_type: filters.sort_type || 'desc'
    }

    let res
    if (route.path.startsWith('/tim-kiem') && route.query.keyword) {
      res = await searchMovies(route.query.keyword, commonParams)
    } else if (route.path.startsWith('/the-loai/') && route.params.slug) {
      res = await getMoviesByCategory(route.params.slug, {
        ...commonParams,
        category: undefined
      })
    } else if (route.path.startsWith('/quoc-gia/') && route.params.slug) {
      res = await getMoviesByCountry(route.params.slug, {
        ...commonParams,
        country: undefined
      })
    } else if (route.path.startsWith('/nam/') && route.params.year) {
      res = await getMoviesByYear(route.params.year, {
        ...commonParams,
        year: undefined
      })
    } else {
      res = await getMoviesList(filters.type || '', commonParams)
    }

    movies.value = res?.data?.items || []
    if (res?.data?.APP_DOMAIN_CDN_IMAGE) {
      cdnDomain.value = res.data.APP_DOMAIN_CDN_IMAGE
    }
    if (res?.data?.params?.pagination) {
      pagination.value = res.data.params.pagination
    }
    document.title = `${pageTitle.value} - Movie47`
  } catch (err) {
    error.value = err.message || 'Lỗi tải danh sách phim'
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  router.push({
    path: '/filter',
    query: {
      type: filters.type || undefined,
      category: filters.category || undefined,
      country: filters.country || undefined,
      year: filters.year || undefined,
      sort_lang: filters.sort_lang || undefined,
      sort_field: filters.sort_field || undefined,
      page: 1
    }
  })
}

function goPage(p) {
  router.push({
    path: route.path,
    query: { ...route.query, page: p }
  })
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(async () => {
  syncFiltersFromRoute()
  loadMovies()
  try {
    const [catRes, cntRes, yrRes] = await Promise.allSettled([
      getCategories(),
      getCountries(),
      getYears()
    ])
    if (catRes.status === 'fulfilled') categories.value = catRes.value?.data?.items || []
    if (cntRes.status === 'fulfilled') countries.value = cntRes.value?.data?.items || []
    if (yrRes.status === 'fulfilled' && yrRes.value?.data?.items?.length) {
      years.value = yrRes.value.data.items.slice(0, 20).map((y) => y.year)
    }
  } catch {
    // ignore metadata errors
  }
})

watch(
  () => [route.fullPath],
  () => {
    syncFiltersFromRoute()
    loadMovies()
  }
)
</script>
