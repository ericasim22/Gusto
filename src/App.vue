<script setup>
import { RouterLink, RouterView } from 'vue-router'
import NavBar from './components/NavBar.vue';
</script>

<template>
  <header>
    <NavBar />
    <main>
      <RouterView />
    </main>
  </header>

  <RouterView />
</template>

<style scoped>
nav {
  padding: 1rem;
  background: #f4f4f4;
}
nav a {
  margin-right: 10px;
  text-decoration: none;
  font-weight: bold;
  color: #2c3e50;
}
nav a.router-link-active {
  color: #42b983; /* Highlights the current page link */
}
</style>