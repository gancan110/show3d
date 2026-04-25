<template>
  <nav class="navbar">
    <div class="navbar-brand">
      <span class="logo">🌐</span>
      <span class="brand-name">智慧可视化平台</span>
    </div>
    
    <div class="navbar-nav">
      <button 
        v-for="item in navItems" 
        :key="item.id"
        :class="['nav-item', { active: currentRoute === item.path }]"
        @click="navigateTo(item.path)"
      >
        <span class="nav-icon">{{ item.icon }}</span>
        <span class="nav-text">{{ item.name }}</span>
      </button>
    </div>
    
    <div class="navbar-status">
      <span class="status-indicator" :class="getStatusClass()"></span>
      <span class="status-text">{{ getStatusText() }}</span>
    </div>
  </nav>
</template>

<script setup>
/**
 * 导航栏组件
 * 提供场景切换导航功能
 */

import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'

// 获取路由实例
const router = useRouter()
const route = useRoute()

// 当前路由路径
const currentRoute = ref('/')

// 导航菜单项配置
const navItems = [
  { id: 'industrial', name: '智慧园区', icon: '🏭', path: '/' },
  { id: 'fruit', name: '水果营养', icon: '🍑', path: '/fruit' },
  { id: 'models', name: '模型管理', icon: '🗂️', path: '/models' }
]

/**
 * 导航到指定路径
 * @param {string} path - 目标路由路径
 */
const navigateTo = (path) => {
  if (currentRoute.value !== path) {
    router.push(path)
  }
}

/**
 * 路由变化监听器
 */
const onRouteChange = () => {
  currentRoute.value = route.path
}

/**
 * 获取状态指示器样式类
 * @returns {string} 样式类名
 */
const getStatusClass = () => {
  switch (currentRoute.value) {
    case '/': return 'industrial'
    case '/fruit': return 'fruit'
    case '/models': return 'models'
    default: return 'industrial'
  }
}

/**
 * 获取状态文本
 * @returns {string} 状态文本
 */
const getStatusText = () => {
  switch (currentRoute.value) {
    case '/': return '智慧园区'
    case '/fruit': return '水果营养'
    case '/models': return '模型管理'
    default: return '智慧园区'
  }
}

/**
 * 组件挂载时初始化
 */
onMounted(() => {
  currentRoute.value = route.path
  // 监听路由变化
  router.afterEach(onRouteChange)
})

/**
 * 组件卸载时清理
 */
onUnmounted(() => {
  // 移除路由监听器
})
</script>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: rgba(10, 22, 40, 0.95);
  backdrop-filter: blur(15px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
  z-index: 1000;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.3);
}

.navbar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.logo {
  font-size: 28px;
  animation: pulse 2s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.brand-name {
  font-size: 18px;
  font-weight: 600;
  color: #06b6d4;
  letter-spacing: 1px;
}

.navbar-nav {
  display: flex;
  gap: 10px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  background: rgba(30, 41, 59, 0.5);
  border: none;
  border-radius: 10px;
  color: #94a3b8;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
}

.nav-item:hover {
  background: rgba(30, 41, 59, 0.8);
  color: #f1f5f9;
  transform: translateY(-2px);
}

.nav-item.active {
  background: linear-gradient(135deg, #06b6d4, #0891b2);
  color: white;
  box-shadow: 0 4px 15px rgba(6, 182, 212, 0.4);
}

.nav-icon {
  font-size: 18px;
}

.nav-text {
  font-weight: 500;
}

.navbar-status {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 16px;
  background: rgba(30, 41, 59, 0.5);
  border-radius: 20px;
}

.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  animation: statusPulse 2s ease-in-out infinite;
}

.status-indicator.industrial {
  background: #06b6d4;
  box-shadow: 0 0 10px #06b6d4;
}

.status-indicator.fruit {
  background: #ff6b6b;
  box-shadow: 0 0 10px #ff6b6b;
}

.status-indicator.models {
  background: #a855f7;
  box-shadow: 0 0 10px #a855f7;
}

@keyframes statusPulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.status-text {
  font-size: 13px;
  color: #cbd5e1;
}
</style>