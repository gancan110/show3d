<template>
  <div ref="container" class="scene-container"></div>
</template>

<script setup>
// 导入Vue组合式API
import { ref, onMounted, onUnmounted } from 'vue'
// 导入Three.js核心库
import * as THREE from 'three'
// 导入轨道控制器（用于相机交互）
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'

// Vue响应式引用：场景容器DOM元素
const container = ref(null)
// 定义组件事件：水果点击事件
const emit = defineEmits(['fruit-click'])

// Three.js核心对象声明
let scene, camera, renderer, controls
// 可点击对象数组（用于射线检测）
let clickableObjects = []
// 桃子对象数组（存储场景中的桃子）
let peaches = []
// 动画帧ID（用于取消动画）
let animationFrameId = null

// 桃子品种信息
const peachVarieties = [
  { name: '水蜜桃', description: '果肉细腻，汁水丰富，甜度高，富含维生素C和膳食纤维' },
  { name: '蟠桃', description: '形状扁圆，口感脆甜，含有丰富的钾元素' },
  { name: '黄桃', description: '果肉金黄，酸甜可口，富含胡萝卜素' }
]

/**
 * 初始化Three.js场景
 * 创建场景、相机、渲染器和各种3D对象
 */
const initScene = () => {
  // 创建场景对象（3D世界容器）
  scene = new THREE.Scene()
  // 设置场景背景色（深紫色，与工业场景一致）
  scene.background = new THREE.Color(0x0a0a1a)
  // 添加雾化效果（增强深度感）
  scene.fog = new THREE.Fog(0x0a0a1a, 15, 40)

  // 创建透视相机（模拟人眼视角）
  // 参数：视角60°、宽高比、近裁剪面、远裁剪面
  camera = new THREE.PerspectiveCamera(60, container.value.clientWidth / container.value.clientHeight, 0.1, 1000)
  // 设置相机位置（x, y, z）
  camera.position.set(8, 6, 10)
  // 相机看向场景原点
  camera.lookAt(0, 0, 0)

  // 创建WebGL渲染器（负责绘制场景）
  renderer = new THREE.WebGLRenderer({ antialias: true })
  // 设置渲染器尺寸
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
  // 适配高分辨率屏幕
  renderer.setPixelRatio(window.devicePixelRatio)
  // 启用阴影
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  // 将渲染器DOM元素添加到容器
  container.value.appendChild(renderer.domElement)

  // 创建轨道控制器（允许用户交互旋转/缩放视角）
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true          // 启用阻尼效果（平滑移动）
  controls.dampingFactor = 0.05          // 阻尼系数

  // 初始化场景元素
  setupLighting()       // 设置光照系统
  createFloor()         // 创建地面
  createWaterSurface()  // 创建水面效果
  createPeaches()       // 创建桃子模型
  createParticles()     // 创建粒子效果（水滴）
  setupClickDetection() // 设置点击检测

  // 添加窗口大小变化监听
  window.addEventListener('resize', handleResize)
  // 启动动画循环
  animate()
}

/**
 * 设置场景光照系统
 * 包含环境光、方向光和点光源
 */
const setupLighting = () => {
  // 环境光：均匀照亮整个场景，消除死角
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  // 方向光：模拟太阳光，主要光源
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(10, 15, 10)
  directionalLight.castShadow = true           // 启用阴影
  directionalLight.shadow.mapSize.width = 2048 // 阴影分辨率
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5   // 阴影近裁剪面
  directionalLight.shadow.camera.far = 50     // 阴影远裁剪面
  directionalLight.shadow.camera.left = -20
  directionalLight.shadow.camera.right = 20
  directionalLight.shadow.camera.top = 20
  directionalLight.shadow.camera.bottom = -20
  scene.add(directionalLight)

  // 暖色补光
  const fillLight = new THREE.PointLight(0xffa07a, 0.5, 50)
  fillLight.position.set(-8, 5, -8)
  scene.add(fillLight)

  // 粉色边缘光
  const rimLight = new THREE.PointLight(0xffc0cb, 0.3, 50)
  rimLight.position.set(8, 10, -8)
  scene.add(rimLight)
}

/**
 * 创建地面
 * 包含平面网格和坐标辅助线
 */
const createFloor = () => {
  // 创建平面几何体（30x30单位）
  const geometry = new THREE.PlaneGeometry(30, 30)
  // 创建物理材质（深色地面）
  const material = new THREE.MeshStandardMaterial({
    color: 0x1e293b,    // 深蓝色
    roughness: 0.8,     // 粗糙度
    metalness: 0.2      // 金属度
  })
  const floor = new THREE.Mesh(geometry, material)
  floor.rotation.x = -Math.PI / 2 // 旋转90度使其水平
  floor.receiveShadow = true       // 接收阴影
  scene.add(floor)

  // 添加网格辅助线（方便观察坐标）
  const gridHelper = new THREE.GridHelper(30, 30, 0x334155, 0x1e293b)
  scene.add(gridHelper)
}

/**
 * 创建水面效果
 */
const createWaterSurface = () => {
  // 水面主体
  const waterGeometry = new THREE.PlaneGeometry(25, 25)
  const waterMaterial = new THREE.MeshStandardMaterial({
    color: 0x0a3d62,
    transparent: true,
    opacity: 0.8,
    roughness: 0.1,
    metalness: 0.8,
    depthWrite: false
  })
  const water = new THREE.Mesh(waterGeometry, waterMaterial)
  water.rotation.x = -Math.PI / 2
  water.position.y = -0.05
  water.receiveShadow = true
  scene.add(water)

  // 水面反射层
  const waterReflectGeometry = new THREE.PlaneGeometry(25, 25)
  const waterReflectMaterial = new THREE.MeshStandardMaterial({
    color: 0x1e6f9f,
    transparent: true,
    opacity: 0.3,
    roughness: 0.9,
    depthWrite: false
  })
  const waterReflect = new THREE.Mesh(waterReflectGeometry, waterReflectMaterial)
  waterReflect.rotation.x = -Math.PI / 2
  waterReflect.position.y = 0.01
  waterReflect.receiveShadow = false
  scene.add(waterReflect)

  // 存储水面对象用于动画
  water.userData.isWater = true
  waterReflect.userData.isWater = true
  scene.userData.waterObjects = [water, waterReflect]
}

/**
 * 创建桃子模型
 * @param {Object} position - 位置坐标
 * @param {number} scale - 缩放比例
 * @param {number} rotationY - Y轴旋转角度
 * @param {boolean} isCut - 是否为切开的桃子
 * @returns {THREE.Group} 桃子组对象
 */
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
  
  group.userData = { 
    objectType: 'peach', 
    peachInfo: peachVarieties[Math.floor(Math.random() * peachVarieties.length)] 
  }

  scene.add(group)
  peaches.push(group)
  clickableObjects.push(group)

  return group
}

/**
 * 创建桃子渐变纹理
 * @returns {THREE.CanvasTexture} 渐变纹理
 */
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

/**
 * 创建多个桃子模型
 */
const createPeaches = () => {
  createPeach({ x: -2.5, y: 0.8, z: -1 }, 1.2, 0)
  createPeach({ x: 0, y: 1.5, z: -0.5 }, 1.4, Math.PI / 6)
  createPeach({ x: 2.5, y: 0.9, z: -0.8 }, 1.1, -Math.PI / 4)
  createPeach({ x: -1, y: 0.6, z: 1.5 }, 0.9, Math.PI / 3)
  createPeach({ x: 1.5, y: 0.7, z: 1.2 }, 1.0, -Math.PI / 6)
  createPeach({ x: 0, y: 0.5, z: 1 }, 0.8, Math.PI / 2, true)
}

/**
 * 创建粒子效果（水滴）
 */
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

/**
 * 设置点击检测
 */
const setupClickDetection = () => {
  const raycaster = new THREE.Raycaster()
  const mouse = new THREE.Vector2()

  container.value.addEventListener('click', (event) => {
    const rect = container.value.getBoundingClientRect()
    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1

    raycaster.setFromCamera(mouse, camera)

    const intersects = raycaster.intersectObjects(clickableObjects, true)

    if (intersects.length > 0) {
      let clickedObject = intersects[0].object
      while (clickedObject.parent && !clickedObject.userData.objectType) {
        clickedObject = clickedObject.parent
      }

      if (clickedObject.userData.objectType === 'peach' && clickedObject.userData.peachInfo) {
        emit('fruit-click', clickedObject.userData.peachInfo)
      }
    }
  })
}

/**
 * 处理窗口大小变化
 */
const handleResize = () => {
  if (!container.value) return
  camera.aspect = container.value.clientWidth / container.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
}

/**
 * 动画循环
 */
const animate = () => {
  animationFrameId = requestAnimationFrame(animate)

  // 每2帧更新一次桃子动画，减少计算量
  if (Date.now() % 2 === 0) {
    const time = Date.now() * 0.001
    peaches.forEach((peach, index) => {
      peach.rotation.y += 0.005
      peach.position.y = peach.position.y + Math.sin(time + index) * 0.002
    })

    // 水面动画效果
    if (scene.userData.waterObjects) {
      scene.userData.waterObjects.forEach((water, index) => {
        if (water.geometry && water.geometry.attributes.position) {
          const positions = water.geometry.attributes.position.array
          for (let i = 0; i < positions.length; i += 3) {
            // 简单的波动效果，避免闪屏
            positions[i + 1] = Math.sin(positions[i] * 0.1 + time + index) * 0.01 + 
                             Math.sin(positions[i + 2] * 0.1 + time + index) * 0.01
          }
          water.geometry.attributes.position.needsUpdate = true
        }
      })
    }

    // 粒子动画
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
  }

  // 只有当控制器有变化时才更新
  if (controls.enabled) {
    controls.update()
  }
  
  renderer.render(scene, camera)
}

/**
 * 组件挂载时初始化场景
 */
onMounted(() => {
  initScene()
})

/**
 * 组件卸载时清理资源
 */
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
.scene-container {
  width: 100%;
  height: 100%;
  position: absolute;
  top: 0;
  left: 0;
}
</style>