<template>
  <div class="model-library">
    <h3>📚 模型库</h3>
    
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <span>加载模型列表...</span>
    </div>

    <div v-else-if="models.length === 0" class="empty-state">
      <p>暂无模型</p>
      <p class="hint">请通过上传功能添加模型</p>
    </div>

    <div v-else class="model-grid">
      <div 
        v-for="model in models" 
        :key="model.id"
        class="model-card"
        @click="selectModel(model)"
      >
        <div class="model-icon">🗂️</div>
        <div class="model-info">
          <h4>{{ model.name }}</h4>
          <p>{{ model.format.toUpperCase() }} - {{ formatSize(model.size) }}</p>
        </div>
        <button class="load-btn">加载</button>
      </div>
    </div>

    <div v-if="selectedModel" class="selected-info">
      <p>已选择: {{ selectedModel.name }}</p>
      <button class="btn-add-scene" @click="addToScene">添加到场景</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ModelService } from '../services/modelService'

const emit = defineEmits(['model-select', 'model-add'])

const modelService = new ModelService()
const models = ref([])
const loading = ref(true)
const selectedModel = ref(null)

onMounted(() => {
  fetchModels()
})

const fetchModels = async () => {
  loading.value = true
  const modelList = await modelService.getModelList()
  models.value = modelList
  loading.value = false
}

const formatSize = (bytes) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const selectModel = (model) => {
  selectedModel.value = model
  emit('model-select', model)
}

const addToScene = async () => {
  if (!selectedModel.value) return

  emit('model-add', selectedModel.value)
}
</script>

<style scoped>
.model-library {
  background: rgba(10, 22, 40, 0.95);
  border-radius: 12px;
  padding: 20px;
  color: white;
}

.model-library h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #06b6d4;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 30px;
  color: #06b6d4;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #06b6d4;
  border-top-color: transparent;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.empty-state {
  text-align: center;
  padding: 30px;
  color: #64748b;
}

.empty-state .hint {
  font-size: 12px;
  margin-top: 5px;
}

.model-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;
}

.model-card {
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(30, 41, 59, 0.8);
  border-radius: 10px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.model-card:hover {
  background: rgba(30, 41, 59, 1);
  transform: translateX(5px);
}

.model-icon {
  font-size: 32px;
}

.model-info {
  flex: 1;
}

.model-info h4 {
  margin: 0 0 5px 0;
  color: #f1f5f9;
}

.model-info p {
  margin: 0;
  font-size: 12px;
  color: #94a3b8;
}

.load-btn {
  background: #06b6d4;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  transition: background 0.3s;
}

.load-btn:hover {
  background: #0891b2;
}

.selected-info {
  margin-top: 20px;
  padding: 15px;
  background: rgba(6, 182, 212, 0.1);
  border-radius: 8px;
  border: 1px solid rgba(6, 182, 212, 0.3);
}

.selected-info p {
  margin: 0 0 10px 0;
  color: #06b6d4;
}

.btn-add-scene {
  background: #22c55e;
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.btn-add-scene:hover {
  background: #16a34a;
}
</style>