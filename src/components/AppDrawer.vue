<template>
  <div v-if="open" class="drawer-backdrop" @click="$emit('close')"></div>
  <aside class="q-drawer" :class="{ open }">
    <div class="drawer-top">
      <button
        type="button"
        class="drawer-close-btn"
        aria-label="Đóng menu"
        @click="$emit('close')"
      >
        <span class="material-icons">close</span>
      </button>
    </div>

    <router-link to="/" class="drawer-item" active-class="active" @click="$emit('close')">
      <span class="material-icons">home</span>
      <span>Trang chủ</span>
    </router-link>

    <router-link
      to="/the-loai/hanh-dong"
      class="drawer-item"
      @click="$emit('close')"
    >
      <span class="material-icons">category</span>
      <span>Thể loại</span>
    </router-link>

    <router-link
      to="/quoc-gia/han-quoc"
      class="drawer-item"
      @click="$emit('close')"
    >
      <span class="material-icons">public</span>
      <span>Quốc gia</span>
    </router-link>

    <!-- Năm accordion -->
    <button
      type="button"
      class="drawer-accordion-header"
      @click="yearOpen = !yearOpen"
    >
      <span class="drawer-accordion-left">
        <span class="material-icons">calendar_today</span>
        <span>Năm</span>
      </span>
      <span class="material-icons">{{ yearOpen ? 'expand_less' : 'expand_more' }}</span>
    </button>
    <div v-if="yearOpen" class="drawer-sublist">
      <router-link
        v-for="y in yearsList"
        :key="y"
        :to="`/nam/${y}`"
        class="drawer-subitem"
        @click="$emit('close')"
      >
        <span>Năm {{ y }}</span>
      </router-link>
    </div>

    <!-- Loại phim accordion -->
    <button
      type="button"
      class="drawer-accordion-header"
      @click="typeOpen = !typeOpen"
    >
      <span class="drawer-accordion-left">
        <span class="material-icons">movie</span>
        <span>Loại phim</span>
      </span>
      <span class="material-icons">{{ typeOpen ? 'expand_less' : 'expand_more' }}</span>
    </button>
    <div v-if="typeOpen" class="drawer-sublist">
      <router-link
        v-for="t in movieTypes"
        :key="t.slug"
        :to="`/danh-sach/${t.slug}`"
        class="drawer-subitem"
        @click="$emit('close')"
      >
        <span class="material-icons" style="font-size: 18px">{{ t.icon }}</span>
        <span>{{ t.label }}</span>
      </router-link>
    </div>

    <router-link to="/filter" class="drawer-item" @click="$emit('close')">
      <span class="material-icons">filter_alt</span>
      <span>Lọc phim</span>
    </router-link>

    <div class="drawer-separator"></div>

    <div class="drawer-section-title">Thể loại nổi bật</div>
    <router-link
      v-for="cat in featuredCategories"
      :key="cat.slug"
      :to="`/the-loai/${cat.slug}`"
      class="drawer-item"
      @click="$emit('close')"
    >
      <span class="material-icons" style="font-size: 20px">label</span>
      <span>{{ cat.name }}</span>
    </router-link>

    <div class="drawer-separator"></div>

    <div class="drawer-section-title">Ngôn ngữ</div>
    <div class="drawer-lang-group">
      <button
        type="button"
        class="lang-btn"
        :class="{ active: lang === 'en' }"
        @click="lang = 'en'"
      >
        English
      </button>
      <button
        type="button"
        class="lang-btn"
        :class="{ active: lang === 'vi' }"
        @click="lang = 'vi'"
      >
        Tiếng Việt
      </button>
    </div>
  </aside>
</template>

<script setup>
import { onMounted, ref } from 'vue'
import { getCategories, getYears } from '../api/kkphim'

defineProps({
  open: {
    type: Boolean,
    default: false
  }
})

defineEmits(['close'])

const yearOpen = ref(false)
const typeOpen = ref(true)
const lang = ref('vi')

const yearsList = ref([2026, 2025, 2024, 2023, 2022, 2021, 2020])
const featuredCategories = ref([
  { name: 'Hành Động', slug: 'hanh-dong' },
  { name: 'Tình Cảm', slug: 'tinh-cam' },
  { name: 'Hài Hước', slug: 'hai-huoc' },
  { name: 'Cổ Trang', slug: 'co-trang' },
  { name: 'Viễn Tưởng', slug: 'vien-tuong' },
  { name: 'Kinh Dị', slug: 'kinh-di' }
])

const movieTypes = [
  { label: 'Phim Bộ', slug: 'phim-bo', icon: 'tv' },
  { label: 'Phim Lẻ', slug: 'phim-le', icon: 'local_movies' },
  { label: 'Hoạt Hình', slug: 'hoat-hinh', icon: 'animation' },
  { label: 'TV Shows', slug: 'tv-shows', icon: 'live_tv' }
]

onMounted(async () => {
  try {
    const [catRes, yearRes] = await Promise.allSettled([
      getCategories(),
      getYears()
    ])
    if (catRes.status === 'fulfilled' && catRes.value?.data?.items?.length) {
      featuredCategories.value = catRes.value.data.items.slice(0, 10)
    }
    if (yearRes.status === 'fulfilled' && yearRes.value?.data?.items?.length) {
      yearsList.value = yearRes.value.data.items.slice(0, 10).map((i) => i.year)
    }
  } catch {
    // keep defaults
  }
})
</script>
