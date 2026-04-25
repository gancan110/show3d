<template>
  <div class="nutrition-panel">
    <h2>🍑 桃子营养成分</h2>
    <div class="nutrition-grid">
      <div class="nutrition-item" v-for="item in nutritionData" :key="item.name">
        <div class="item-icon">{{ item.icon }}</div>
        <div class="item-name">{{ item.name }}</div>
        <div class="item-value">{{ item.value }}</div>
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: item.percentage + '%', background: item.color }"></div>
        </div>
      </div>
    </div>
    <div class="nutrition-facts">
      <h3>营养 Facts</h3>
      <div class="fact-row">
        <span>热量</span>
        <span>39 kcal / 100g</span>
      </div>
      <div class="fact-row">
        <span>水分</span>
        <span>89.2 g</span>
      </div>
      <div class="fact-row">
        <span>蛋白质</span>
        <span>0.9 g</span>
      </div>
      <div class="fact-row">
        <span>脂肪</span>
        <span>0.2 g</span>
      </div>
      <div class="fact-row">
        <span>碳水化合物</span>
        <span>9.5 g</span>
      </div>
      <div class="fact-row">
        <span>膳食纤维</span>
        <span>1.5 g</span>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 营养成分面板组件
 * 展示水果的营养成分信息
 */

import { ref } from 'vue'

// 营养成分数据
const nutritionData = ref([
  { name: '维生素C', value: '6.6 mg', percentage: 80, color: '#ef4444', icon: '💊' },
  { name: '维生素A', value: '3 μg', percentage: 65, color: '#f59e0b', icon: '👁️' },
  { name: '钾', value: '190 mg', percentage: 90, color: '#22c55e', icon: '⚡' },
  { name: '镁', value: '9 mg', percentage: 55, color: '#3b82f6', icon: '💚' },
  { name: '膳食纤维', value: '1.5 g', percentage: 70, color: '#8b5cf6', icon: '🌿' },
  { name: '抗氧化剂', value: '高含量', percentage: 85, color: '#ec4899', icon: '✨' }
])
</script>

<style scoped>
.nutrition-panel {
  position: absolute;
  top: 20px;
  right: 20px;
  margin-top: -60px;
  width: 320px;
  background: rgba(10, 22, 40, 0.95);
  border-radius: 16px;
  padding: 20px;
  color: white;
  z-index: 100;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.nutrition-panel h2 {
  font-size: 20px;
  margin-bottom: 20px;
  color: #ff6b6b;
  text-align: center;
}

.nutrition-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 15px;
  margin-bottom: 20px;
}

.nutrition-item {
  background: rgba(30, 41, 59, 0.8);
  border-radius: 12px;
  padding: 15px;
  text-align: center;
}

.item-icon {
  font-size: 24px;
  margin-bottom: 8px;
}

.item-name {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 5px;
}

.item-value {
  font-size: 14px;
  font-weight: bold;
  color: #f1f5f9;
  margin-bottom: 8px;
}

.progress-bar {
  height: 4px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 1s ease;
}

.nutrition-facts {
  background: rgba(30, 41, 59, 0.8);
  border-radius: 12px;
  padding: 15px;
}

.nutrition-facts h3 {
  font-size: 14px;
  color: #ff6b6b;
  margin-bottom: 12px;
  text-align: center;
}

.fact-row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  font-size: 12px;
}

.fact-row:last-child {
  border-bottom: none;
}

.fact-row span:first-child {
  color: #94a3b8;
}

.fact-row span:last-child {
  color: #f1f5f9;
  font-weight: 500;
}
</style>