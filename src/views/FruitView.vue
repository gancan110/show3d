<template>
  <div class="fruit-view">
    <FruitNutritionScene @fruit-click="handleFruitClick" />
    <NutritionPanel />
    <DeviceInfoOverlay 
      v-if="selectedFruit"
      :device="selectedFruit"
      @close="selectedFruit = null"
    />
  </div>
</template>

<script setup>
/**
 * 水果营养视图组件
 * 展示3D水果场景和营养成分信息面板
 */

import { ref } from 'vue'
import FruitNutritionScene from '../scenes/FruitNutritionScene.vue'
import NutritionPanel from '../components/NutritionPanel.vue'
import DeviceInfoOverlay from '../components/DeviceInfoOverlay.vue'

// 选中的水果信息
const selectedFruit = ref(null)

/**
 * 处理水果点击事件
 * @param {Object} fruitInfo - 水果信息
 */
const handleFruitClick = (fruitInfo) => {
  selectedFruit.value = {
    id: fruitInfo.name,
    name: fruitInfo.name,
    status: 'normal',
    description: fruitInfo.description
  }
  
  // 3秒后自动关闭
  setTimeout(() => {
    selectedFruit.value = null
  }, 3000)
}
</script>

<style scoped>
.fruit-view {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>