<template>
  <div class="model-uploader">
    <h3>📤 上传模型文件</h3>
    
    <div class="upload-area" @click="triggerFileInput" @dragover.prevent @drop="handleDrop">
      <input 
        ref="fileInput"
        type="file" 
        :accept="acceptFormats"
        @change="handleFileSelect"
        class="file-input"
      />
      <div class="upload-icon">📁</div>
      <p>点击或拖拽文件到此处上传</p>
      <p class="hint">支持格式: GLB, GLTF, OBJ</p>
    </div>

    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      <span>加载中... {{ progress }}%</span>
    </div>

    <div v-if="error" class="error-message">
      ❌ {{ error }}
    </div>

    <div v-if="modelLoaded" class="preview-section">
      <h4>👁️ 预览</h4>
      <div ref="previewContainer" class="preview-container"></div>
      <button class="btn-confirm" @click="confirmModel">确认使用此模型</button>
      <button class="btn-cancel" @click="clearPreview">重新选择</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { ModelService } from '../services/modelService'

const emit = defineEmits(['model-loaded', 'model-confirm'])

const fileInput = ref(null)
const previewContainer = ref(null)
const loading = ref(false)
const progress = ref(0)
const error = ref('')
const modelLoaded = ref(false)

const modelService = new ModelService()

const acceptFormats = computed(() => {
  return modelService.getSupportedFormats().map(f => `.${f}`).join(',')
})

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleFileSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    processFile(file)
  }
}

const handleDrop = (event) => {
  const file = event.dataTransfer.files[0]
  if (file) {
    processFile(file)
  }
}

const processFile = (file) => {
  // 验证文件格式
  if (!modelService.isValidFormat(file)) {
    error.value = '不支持的文件格式，请上传 GLB/GLTF/OBJ 格式'
    return
  }

  // 验证文件大小（最大50MB）
  if (file.size > 50 * 1024 * 1024) {
    error.value = '文件大小超过限制（最大50MB）'
    return
  }

  loading.value = true
  progress.value = 0
  error.value = ''
  modelLoaded.value = false

  modelService.loadModelFromFile(
    file,
    (model) => {
      loading.value = false
      modelLoaded.value = true
      renderPreview(model)
      emit('model-loaded', model)
    },
    (xhr) => {
      progress.value = Math.round((xhr.loaded / xhr.total) * 100)
    },
    (err) => {
      loading.value = false
      error.value = `模型加载失败: ${err.message}`
    }
  )
}

let scene, camera, renderer, animationId

const renderPreview = (model) => {
  // 清理之前的预览
  if (renderer) {
    renderer.dispose()
    while (previewContainer.value.firstChild) {
      previewContainer.value.removeChild(previewContainer.value.firstChild)
    }
  }

  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1e293b)

  // 创建相机
  camera = new THREE.PerspectiveCamera(75, previewContainer.value.clientWidth / previewContainer.value.clientHeight, 0.1, 1000)
  camera.position.z = 5

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(previewContainer.value.clientWidth, previewContainer.value.clientHeight)
  previewContainer.value.appendChild(renderer.domElement)

  // 添加光照
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.5)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(5, 5, 5)
  scene.add(directionalLight)

  // 添加模型
  scene.add(model)

  // 开始动画
  animate()
}

const animate = () => {
  animationId = requestAnimationFrame(animate)

  // 自动旋转
  scene.rotation.y += 0.01

  renderer.render(scene, camera)
}

const confirmModel = () => {
  emit('model-confirm')
}

const clearPreview = () => {
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
    while (previewContainer.value.firstChild) {
      previewContainer.value.removeChild(previewContainer.value.firstChild)
    }
  }
  modelLoaded.value = false
  error.value = ''
  fileInput.value.value = ''
}
</script>

<style scoped>
.model-uploader {
  background: rgba(10, 22, 40, 0.95);
  border-radius: 12px;
  padding: 20px;
  color: white;
}

.model-uploader h3 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #06b6d4;
}

.upload-area {
  border: 2px dashed #334155;
  border-radius: 12px;
  padding: 30px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
}

.upload-area:hover {
  border-color: #06b6d4;
  background: rgba(6, 182, 212, 0.1);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 10px;
}

.upload-area p {
  margin: 5px 0;
  color: #94a3b8;
}

.hint {
  font-size: 12px;
  color: #64748b;
}

.file-input {
  display: none;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 20px;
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

.error-message {
  background: rgba(239, 68, 68, 0.2);
  border: 1px solid #ef4444;
  border-radius: 8px;
  padding: 12px;
  margin: 15px 0;
  color: #ef4444;
}

.preview-section {
  margin-top: 20px;
}

.preview-section h4 {
  margin-bottom: 10px;
  color: #38bdf8;
}

.preview-container {
  width: 100%;
  height: 250px;
  border: 1px solid #334155;
  border-radius: 8px;
  margin-bottom: 15px;
}

.btn-confirm, .btn-cancel {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  margin-right: 10px;
  transition: all 0.3s ease;
}

.btn-confirm {
  background: #22c55e;
  color: white;
}

.btn-confirm:hover {
  background: #16a34a;
}

.btn-cancel {
  background: #374151;
  color: white;
}

.btn-cancel:hover {
  background: #4b5563;
}
</style>