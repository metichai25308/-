<template>
  <div class="app-container">
    <Navbar v-if="!['login', 'register'].includes($route.name)" />
    <div class="main-content">
      <router-view></router-view>
    </div>
  </div>
</template>

<script setup>
import Navbar from './components/Navbar.vue';
</script>

<style>
/* Global styles are now handled in style.css */
.main-content {
  padding-bottom: 2rem;
}
</style>
