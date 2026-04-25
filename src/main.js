/**
 * 应用入口文件
 * 初始化Vue应用、路由和全局配置
 */

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

/**
 * 创建Vue应用实例
 */
const app = createApp(App)

/**
 * 使用Vue Router
 */
app.use(router)

/**
 * 挂载应用到DOM
 */
app.mount('#app')