<template>
  <div class="model-manager-view">
    <div class="side-panel">
      <ModelUploader 
        @model-loaded="handleModelLoaded"
        @model-confirm="handleModelConfirm"
      />
      
      <ModelLibrary 
        @model-select="handleModelSelect"
        @model-add="handleAddToScene"
      />
    </div>
    
    <div class="main-area">
      <div ref="sceneContainer" class="scene-container"></div>
      
      <div class="status-bar">
        <span v-if="currentAction">⚡ {{ currentAction }}</span>
        <span v-else>🟢 就绪</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { ModelService } from '../services/modelService'
import ModelUploader from '../components/ModelUploader.vue'
import ModelLibrary from '../components/ModelLibrary.vue'

const sceneContainer = ref(null)
const currentAction = ref('')

const modelService = new ModelService()

let scene, camera, renderer, controls, animationId

const initScene = () => {
  // 创建场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a0a1a)
  scene.fog = new THREE.Fog(0x0a0a1a, 20, 100)

  // 创建相机
  camera = new THREE.PerspectiveCamera(60, sceneContainer.value.clientWidth / sceneContainer.value.clientHeight, 0.1, 1000)
  camera.position.set(10, 10, 15)

  // 创建渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(sceneContainer.value.clientWidth, sceneContainer.value.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  sceneContainer.value.appendChild(renderer.domElement)

  // 创建控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05

  // 添加光照
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(20, 30, 20)
  directionalLight.castShadow = true
  scene.add(directionalLight)

  // 创建地面网格
  const gridHelper = new THREE.GridHelper(50, 50, 0x334155, 0x1e293b)
  scene.add(gridHelper)

  // 添加静态模型示例（前端打包模型）
  loadStaticModels()

  // 启动动画
  animate()

  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize)
}

const loadStaticModels = () => {
  currentAction.value = '加载示例模型...'
  
  // 加载一个简单的立方体作为占位符
  const geometry = new THREE.BoxGeometry(2, 2, 2)
  const material = new THREE.MeshStandardMaterial({ 
    color: 0x06b6d4,
    metalness: 0.3,
    roughness: 0.4
  })
  const cube = new THREE.Mesh(geometry, material)
  cube.position.set(-5, 1, 0)
  cube.castShadow = true
  scene.add(cube)

  // 加载球体
  const sphereGeometry = new THREE.SphereGeometry(1.5, 32, 32)
  const sphereMaterial = new THREE.MeshStandardMaterial({ 
    color: 0xff6b6b,
    metalness: 0.2,
    roughness: 0.5
  })
  const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial)
  sphere.position.set(5, 1.5, 0)
  sphere.castShadow = true
  scene.add(sphere)

  // 加载圆柱体
  const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 3, 32)
  const cylinderMaterial = new THREE.MeshStandardMaterial({ 
    color: 0x22c55e,
    metalness: 0.3,
    roughness: 0.4
  })
  const cylinder = new THREE.Mesh(cylinderGeometry, cylinderMaterial)
  cylinder.position.set(0, 1.5, -5)
  cylinder.castShadow = true
  scene.add(cylinder)

  currentAction.value = ''
}

const handleModelLoaded = (model) => {
  currentAction.value = '模型加载成功！'
}

const handleModelConfirm = () => {
  currentAction.value = '模型已确认，可添加到场景'
}

const handleModelSelect = (model) => {
  currentAction.value = `已选择: ${model.name}`
}

const handleAddToScene = async (model) => {
  currentAction.value = `正在加载模型: ${model.name}...`
  
  modelService.loadModelFromServer(
    model.id,
    (modelMesh) => {
      modelMesh.position.set(0, 1, 5)
      scene.add(modelMesh)
      currentAction.value = `模型 "${model.name}" 已添加到场景`
      
      setTimeout(() => {
        currentAction.value = ''
      }, 3000)
    },
    (xhr) => {
      const progress = Math.round((xhr.loaded / xhr.total) * 100)
      currentAction.value = `加载中: ${progress}%`
    },
    (error) => {
      currentAction.value = `加载失败: ${error.message}`
    }
  )
}

const animate = () => {
  animationId = requestAnimationFrame(animate)
  
  // 旋转示例模型
  scene.children.forEach(child => {
    if (child instanceof THREE.Mesh && !child.userData.static) {
      child.rotation.y += 0.005
    }
  })

  controls.update()
  renderer.render(scene, camera)
}

const handleResize = () => {
  if (!sceneContainer.value) return
  camera.aspect = sceneContainer.value.clientWidth / sceneContainer.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(sceneContainer.value.clientWidth, sceneContainer.value.clientHeight)
}

onMounted(() => {
  initScene()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
  }
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style scoped>
.model-manager-view {
  display: flex;
  width: 100%;
  height: 100%;
}

.side-panel {
  width: 320px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  background: rgba(10, 22, 40, 0.95);
  overflow-y: auto;
}

.main-area {
  flex: 1;
  position: relative;
}

.scene-container {
  width: 100%;
  height: 100%;
}

.status-bar {
  position: absolute;
  bottom: 20px;
  left: 20px;
  padding: 10px 20px;
  background: rgba(10, 22, 40, 0.9);
  border-radius: 20px;
  color: #06b6d4;
  font-size: 14px;
}
</style>