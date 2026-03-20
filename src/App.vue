<template>
  <!-- hide navbar for certain features where needed -->
  <div v-if="!$route.meta.hideLayout" class="app-container d-flex">
    <NavBar />

    <main class="content-area flex-grow-1">
      <RouterView />
    </main>
  </div>

  <RouterView v-else />
</template>

<script setup>
import { RouterLink, RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue';
</script>

<style scoped>
.content-area {
  margin-left: 250px;
  min-height: 100vh;
  background-color: #ffffff;
}
</style>