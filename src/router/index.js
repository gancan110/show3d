/**
 * Vue Router 路由配置
 * 管理智慧可视化平台的页面路由
 */

import { createRouter, createWebHistory } from 'vue-router'

/**
 * 路由配置列表
 * path: 路由路径
 * name: 路由名称
 * component: 对应的视图组件
 */
const routes = [
  {
    path: '/',
    name: 'industrial',
    component: () => import('../views/IndustrialView.vue')
  },
  {
    path: '/fruit',
    name: 'fruit',
    component: () => import('../views/FruitView.vue')
  },
  {
    path: '/models',
    name: 'models',
    component: () => import('../views/ModelManagerView.vue')
  }
]

/**
 * 创建路由实例
 * 使用 HTML5 History 模式
 */
const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router