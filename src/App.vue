<template>
  <div class="page-shell">
    <AppHeader @toggle-drawer="drawerOpen = !drawerOpen" />
    <AppDrawer :open="drawerOpen" @close="drawerOpen = false" />
    <main style="flex: 1">
      <router-view />
    </main>
    <AppFooter />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import AppDrawer from './components/AppDrawer.vue'
import AppFooter from './components/AppFooter.vue'

const drawerOpen = ref(false)
</script>
