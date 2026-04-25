<template>
  <div class="app-container">
    <NavigationBar />
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
/**
 * 根组件
 * 包含导航栏和路由视图出口
 */

import NavigationBar from './components/NavigationBar.vue'
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app, .app-container {
  width: 100%;
  height: 100%;
  overflow: hidden;
}

body {
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
  background: #0a0a0f;
}

.main-content {
  width: 100%;
  height: calc(100vh - 60px);
  margin-top: 60px;
}
</style>