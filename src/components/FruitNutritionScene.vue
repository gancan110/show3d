<template>
  <div class="fruit-scene-container">
    <div ref="container" class="scene-canvas"></div>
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
    <div class="info-overlay" v-if="selectedPeach">
      <div class="info-content">
        <h3>{{ selectedPeach.name }}</h3>
        <p>{{ selectedPeach.description }}</p>
        <button @click="selectedPeach = null">关闭</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as THREE from 'three'

const container = ref(null)
const selectedPeach = ref(null)

const nutritionData = ref([
  { name: '维生素C', value: '6.6 mg', percentage: 80, color: '#ef4444', icon: '💊' },
  { name: '维生素A', value: '3 μg', percentage: 65, color: '#f59e0b', icon: '👁️' },
  { name: '钾', value: '190 mg', percentage: 90, color: '#22c55e', icon: '⚡' },
  { name: '镁', value: '9 mg', percentage: 55, color: '#3b82f6', icon: '💚' },
  { name: '膳食纤维', value: '1.5 g', percentage: 70, color: '#8b5cf6', icon: '🌿' },
  { name: '抗氧化剂', value: '高含量', percentage: 85, color: '#ec4899', icon: '✨' }
])

let scene, camera, renderer, peaches = []
let animationFrameId = null

const peachInfo = [
  { name: '水蜜桃', description: '果肉细腻，汁水丰富，甜度高，富含维生素C和膳食纤维' },
  { name: '蟠桃', description: '形状扁圆，口感脆甜，含有丰富的钾元素' },
  { name: '黄桃', description: '果肉金黄，酸甜可口，富含胡萝卜素' }
]

const initScene = () => {
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0a1628)
  scene.fog = new THREE.Fog(0x0a1628, 15, 40)

  camera = new THREE.PerspectiveCamera(60, container.value.clientWidth / container.value.clientHeight, 0.1, 1000)
  camera.position.set(8, 6, 10)

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
  renderer.setPixelRatio(window.devicePixelRatio)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.value.appendChild(renderer.domElement)

  setupLighting()
  createWaterSurface()
  createPeaches()
  createParticles()
  setupClickDetection()

  animate()

  window.addEventListener('resize', handleResize)
}

const setupLighting = () => {
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xfff8dc, 0.8)
  directionalLight.position.set(10, 15, 10)
  directionalLight.castShadow = true
  directionalLight.shadow.mapSize.width = 2048
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5
  directionalLight.shadow.camera.far = 50
  directionalLight.shadow.camera.left = -20
  directionalLight.shadow.camera.right = 20
  directionalLight.shadow.camera.top = 20
  directionalLight.shadow.camera.bottom = -20
  scene.add(directionalLight)

  const fillLight = new THREE.PointLight(0xffa07a, 0.5, 50)
  fillLight.position.set(-8, 5, -8)
  scene.add(fillLight)

  const rimLight = new THREE.PointLight(0xffc0cb, 0.3, 50)
  rimLight.position.set(8, 10, -8)
  scene.add(rimLight)
}

const createWaterSurface = () => {
  const waterGeometry = new THREE.PlaneGeometry(30, 30)
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a3d62,
    transparent: true,
    opacity: 0.8,
    roughness: 0.1,
    metalness: 0.8
  })
  const water = new THREE.Mesh(waterGeometry, waterMaterial)
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.1
  water.receiveShadow = true
  scene.add(water)

  const waterReflectGeometry = new THREE.PlaneGeometry(30, 30)
  const waterReflectMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e6f9f,
    transparent: true,
    opacity: 0.3,
    roughness: 0.9
  })
  const waterReflect = new THREE.Mesh(waterReflectGeometry, waterReflectMaterial)
  waterReflect.rotation.x = -Math.PI / 2
  waterReflect.position.y = 0
  scene.add(waterReflect)
}

const createPeach = (position, scale = 1, rotationY = 0, isCut = false) => {
  const group = new THREE.Group()

  let geometry
  if (isCut) {
    geometry = new THREE.SphereGeometry(1, 32, 32, 0, Math.PI)
  } else {
    geometry = new THREE.SphereGeometry(1, 32, 32)
  }

  const peachMaterial = new THREE.MeshStandardMaterial({
    color: 0xff6b6b,
    roughness: 0.4,
    metalness: 0.1
  })
  const peach = new THREE.Mesh(geometry, peachMaterial)
  
  if (!isCut) {
    peach.scale.y = 0.9
    peach.scale.z = 0.95
  } else {
    peach.scale.y = 0.9
    peach.scale.z = 0.95
    peach.rotation.y = Math.PI / 2
  }

  const gradientTexture = createPeachGradient()
  peachMaterial.map = gradientTexture
  peachMaterial.needsUpdate = true

  peach.castShadow = true
  peach.receiveShadow = true
  group.add(peach)

  if (!isCut) {
    const indentGeometry = new THREE.SphereGeometry(0.3, 16, 16)
    const indentMaterial = new THREE.MeshStandardMaterial({ color: 0xcc5555 })
    const indent = new THREE.Mesh(indentGeometry, indentMaterial)
    indent.position.set(0, 0.85, 0)
    group.add(indent)

    const stemGeometry = new THREE.CylinderGeometry(0.08, 0.05, 0.5, 8)
    const stemMaterial = new THREE.MeshStandardMaterial({ color: 0x5d4037 })
    const stem = new THREE.Mesh(stemGeometry, stemMaterial)
    stem.position.set(0, 1.05, 0)
    stem.castShadow = true
    group.add(stem)

    const leafGeometry = new THREE.SphereGeometry(0.25, 16, 16, 0, Math.PI)
    const leafMaterial = new THREE.MeshStandardMaterial({ color: 0x4caf50 })
    const leaf = new THREE.Mesh(leafGeometry, leafMaterial)
    leaf.scale.set(1.5, 0.8, 0.3)
    leaf.position.set(0.25, 1.1, 0)
    leaf.rotation.z = Math.PI / 4
    leaf.castShadow = true
    group.add(leaf)
  } else {
    const insideGeometry = new THREE.SphereGeometry(0.95, 32, 32, 0, Math.PI)
    const insideMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd93d,
      roughness: 0.5,
      metalness: 0.1,
      side: THREE.BackSide
    })
    const inside = new THREE.Mesh(insideGeometry, insideMaterial)
    inside.scale.y = 0.9
    inside.scale.z = 0.95
    inside.rotation.y = Math.PI / 2
    group.add(inside)

    const seedGeometry = new THREE.SphereGeometry(0.15, 16, 16)
    const seedMaterial = new THREE.MeshStandardMaterial({ color: 0x3d2914 })
    const seed = new THREE.Mesh(seedGeometry, seedMaterial)
    seed.position.set(0, 0, 0.7)
    group.add(seed)
  }

  group.scale.set(scale, scale, scale)
  group.position.set(position.x, position.y, position.z)
  group.rotation.y = rotationY
  group.userData = { isPeach: true, peachInfo: peachInfo[Math.floor(Math.random() * peachInfo.length)] }

  scene.add(group)
  peaches.push(group)

  return group
}

const createPeachGradient = () => {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')

  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  gradient.addColorStop(0, '#ff8a8a')
  gradient.addColorStop(0.5, '#ff6b6b')
  gradient.addColorStop(0.8, '#ee5a5a')
  gradient.addColorStop(1, '#cc4444')

  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 256, 256)

  return new THREE.CanvasTexture(canvas)
}

const createPeaches = () => {
  createPeach({ x: -2.5, y: 0.8, z: -1 }, 1.2, 0)
  createPeach({ x: 0, y: 1.5, z: -0.5 }, 1.4, Math.PI / 6)
  createPeach({ x: 2.5, y: 0.9, z: -0.8 }, 1.1, -Math.PI / 4)
  createPeach({ x: -1, y: 0.6, z: 1.5 }, 0.9, Math.PI / 3)
  createPeach({ x: 1.5, y: 0.7, z: 1.2 }, 1.0, -Math.PI / 6)
  createPeach({ x: 0, y: 0.5, z: 1 }, 0.8, Math.PI / 2, true)
}

const createParticles = () => {
  const particlesGeometry = new THREE.BufferGeometry()
  const particlesCount = 50
  const positions = new Float32Array(particlesCount * 3)
  const velocities = new Float32Array(particlesCount * 3)

  for (let i = 0; i < particlesCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 10
    positions[i * 3 + 1] = Math.random() * 2
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10

    velocities[i * 3] = (Math.random() - 0.5) * 0.02
    velocities[i * 3 + 1] = Math.random() * 0.03 + 0.01
    velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.02
  }

  particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))

  const particlesMaterial = new THREE.PointsMaterial({
    size: 0.05,
    color: 0xffffff,
    transparent: true,
    opacity: 0.8
  })

  const particles = new THREE.Points(particlesGeometry, particlesMaterial)
  particles.userData.velocities = velocities
  scene.add(particles)
}

const setupClickDetection = () => {
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  container.value.addEventListener('click', (event) => {
    const rect = container.value.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)

    const intersects = raycaster.intersectObjects(peaches, true)

    if (intersects.length > 0) {
      let clickedObject = intersects[0].object
      while (clickedObject.parent && !clickedObject.userData.isPeach) {
        clickedObject = clickedObject.parent
      }

      if (clickedObject.userData.isPeach && clickedObject.userData.peachInfo) {
        selectedPeach.value = clickedObject.userData.peachInfo
      }
    }
  })
}

const handleResize = () => {
  if (!container.value) return
  camera.aspect = container.value.clientWidth / container.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
}

const animate = () => {
  animationFrameId = requestAnimationFrame(animate)

  peaches.forEach((peach, index) => {
    peach.rotation.y += 0.005
    peach.position.y = 0.8 + Math.sin(Date.now() * 0.001 + index) * 0.05
  })

  scene.children.forEach(child => {
    if (child instanceof THREE.Points && child.userData.velocities) {
      const positions = child.geometry.attributes.position.array
      const velocities = child.userData.velocities

      for (let i = 0; i < positions.length / 3; i++) {
        positions[i * 3] += velocities[i * 3]
        positions[i * 3 + 1] += velocities[i * 3 + 1]
        positions[i * 3 + 2] += velocities[i * 3 + 2]

        if (positions[i * 3 + 1] < 0) {
          positions[i * 3] = (Math.random() - 0.5) * 10
          positions[i * 3 + 1] = 2
          positions[i * 3 + 2] = (Math.random() - 0.5) * 10
        }
      }

      child.geometry.attributes.position.needsUpdate = true
    }
  })

  renderer.render(scene, camera)
}

onMounted(() => {
  initScene()
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
  if (renderer) {
    renderer.dispose()
  }
})
</script>

<style scoped>
.fruit-scene-container {
  width: 100%;
  height: 100%;
  position: relative;
  overflow: hidden;
}

.scene-canvas {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}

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

.info-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 200;
}

.info-content {
  background: rgba(10, 22, 40, 0.95);
  border-radius: 16px;
  padding: 30px 40px;
  text-align: center;
  min-width: 300px;
}

.info-content h3 {
  font-size: 24px;
  color: #ff6b6b;
  margin-bottom: 15px;
}

.info-content p {
  color: #cbd5e1;
  line-height: 1.6;
  margin-bottom: 20px;
}

.info-content button {
  background: #ff6b6b;
  color: white;
  border: none;
  padding: 10px 30px;
  border-radius: 20px;
  cursor: pointer;
  font-size: 14px;
  transition: background 0.3s;
}

.info-content button:hover {
  background: #ee5a5a;
}
</style>