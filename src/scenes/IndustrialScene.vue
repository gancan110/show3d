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
// 定义组件事件：设备点击事件
const emit = defineEmits(['device-click'])

// Three.js核心对象声明
let scene, camera, renderer, controls
// 可点击对象数组（用于射线检测）
let clickableObjects = []
// 设备对象数组（存储场景中的设备）
let devices = []
// 漫游状态标识
let isRoaming = false
// 漫游角度（用于自动漫游动画）
let roamAngle = 0
// 动画帧ID（用于取消动画）
let animationFrameId = null

/**
 * 初始化Three.js场景
 * 创建场景、相机、渲染器和各种3D对象
 */
const initScene = () => {
  // 创建场景对象（3D世界容器）
  scene = new THREE.Scene()
  // 设置场景背景色（深紫色）
  scene.background = new THREE.Color(0x0a0a1a)
  // 添加雾化效果（增强深度感）
  scene.fog = new THREE.Fog(0x0a0a1a, 50, 200)

  // 创建透视相机（模拟人眼视角）
  // 参数：视角60°、宽高比、近裁剪面、远裁剪面
  camera = new THREE.PerspectiveCamera(60, container.value.clientWidth / container.value.clientHeight, 0.1, 500)
  // 设置相机位置（x, y, z）
  camera.position.set(30, 25, 30)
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
  controls.maxPolarAngle = Math.PI / 2.2 // 最大垂直角度（防止翻转）
  controls.minDistance = 10              // 最近观察距离
  controls.maxDistance = 80              // 最远观察距离

  // 初始化场景元素
  setupLighting()          // 设置光照系统
  createFloor()            // 创建地面
  createFactoryBuilding()  // 创建工厂建筑
  createTransformers()     // 创建变压器
  createPipes()            // 创建管道系统
  createSensors()          // 创建传感器
  createControlPanel()     // 创建控制面板
  createPowerLines()       // 创建电力线路
  setupClickDetection()    // 设置点击检测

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
  directionalLight.position.set(30, 40, 30)
  directionalLight.castShadow = true           // 启用阴影
  directionalLight.shadow.mapSize.width = 2048 // 阴影分辨率
  directionalLight.shadow.mapSize.height = 2048
  directionalLight.shadow.camera.near = 0.5   // 阴影近裁剪面
  directionalLight.shadow.camera.far = 200    // 阴影远裁剪面
  directionalLight.shadow.camera.left = -50
  directionalLight.shadow.camera.right = 50
  directionalLight.shadow.camera.top = 50
  directionalLight.shadow.camera.bottom = -50
  scene.add(directionalLight)

  // 蓝色点光源：补充冷色调光照
  const pointLight1 = new THREE.PointLight(0x06b6d4, 0.5, 100)
  pointLight1.position.set(15, 10, 15)
  scene.add(pointLight1)

  // 橙色点光源：补充暖色调光照
  const pointLight2 = new THREE.PointLight(0xf59e0b, 0.3, 100)
  pointLight2.position.set(-15, 10, -15)
  scene.add(pointLight2)
}

/**
 * 创建地面
 * 包含平面网格和坐标辅助线
 */
const createFloor = () => {
  // 创建平面几何体（80x80单位）
  const geometry = new THREE.PlaneGeometry(80, 80)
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
  const gridHelper = new THREE.GridHelper(80, 40, 0x334155, 0x1e293b)
  scene.add(gridHelper)
}

/**
 * 创建工厂主建筑
 * 包含墙体、屋顶和窗户
 */
const createFactoryBuilding = () => {
  // 创建墙体
  const wallGeometry = new THREE.BoxGeometry(40, 8, 30)
  const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x334155 })
  const mainBuilding = new THREE.Mesh(wallGeometry, wallMaterial)
  mainBuilding.position.set(0, 4, 0) // 底部在地面上
  mainBuilding.castShadow = true
  mainBuilding.receiveShadow = true
  scene.add(mainBuilding)

  // 创建屋顶
  const roofGeometry = new THREE.BoxGeometry(42, 2, 32) // 稍微超出墙体
  const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b })
  const roof = new THREE.Mesh(roofGeometry, roofMaterial)
  roof.position.set(0, 9, 0) // 在墙体顶部
  roof.castShadow = true
  scene.add(roof)

  // 创建窗户
  for (let i = 0; i < 8; i++) {
    const windowGeometry = new THREE.BoxGeometry(2.5, 2.5, 0.1)
    const windowMaterial = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.3,
      transparent: true,
      opacity: 0.8
    })
    const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial)
    const row = Math.floor(i / 4)
    const col = i % 4
    windowMesh.position.set(-15 + col * 10, 5 + row * 2, 15.1)
    scene.add(windowMesh)
  }
}

/**
 * 创建变压器设备
 * 在场景中创建多个变压器模型
 */
const createTransformers = () => {
  const positions = [
    { x: -15, y: 0, z: -15 },
    { x: 15, y: 0, z: -15 },
    { x: 0, y: 0, z: -20 }
  ]

  positions.forEach((pos, index) => {
    const group = new THREE.Group()

    // 底座
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(4, 0.5, 3),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    )
    base.position.y = 0.25
    base.castShadow = true
    group.add(base)

    // 变压器主体（圆柱）
    const tank = new THREE.Mesh(
      new THREE.CylinderGeometry(1.2, 1.2, 3, 32),
      new THREE.MeshStandardMaterial({ color: 0x1e40af, metalness: 0.7, roughness: 0.3 })
    )
    tank.position.y = 2
    tank.castShadow = true
    group.add(tank)

    // 顶部盖子
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.5, 32),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    )
    top.position.y = 3.75
    group.add(top)

    // 线圈（圆环）
    const coilMaterial = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.9, roughness: 0.2 })
    const coil1 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.15, 16, 32), coilMaterial)
    coil1.rotation.x = Math.PI / 2
    coil1.position.set(0, 1.5, 0)
    group.add(coil1)

    const coil2 = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.15, 16, 32), coilMaterial)
    coil2.rotation.x = Math.PI / 2
    coil2.position.set(0, 2.5, 0)
    group.add(coil2)

    group.position.set(pos.x, pos.y, pos.z)
    group.userData = { deviceType: 'transformer', deviceId: `T${index + 1}` }
    scene.add(group)
    clickableObjects.push(group)
    devices.push({ id: `T${index + 1}`, mesh: group })
  })
}

/**
 * 创建管道系统
 * 连接各个设备的管道网络
 */
const createPipes = () => {
  const pipeMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.8, roughness: 0.4 })

  const createPipe = (start, end, radius = 0.3) => {
    const dx = end.x - start.x
    const dy = end.y - start.y
    const dz = end.z - start.z
    const length = Math.sqrt(dx * dx + dy * dy + dz * dz)

    const geometry = new THREE.CylinderGeometry(radius, radius, length, 16)
    const pipe = new THREE.Mesh(geometry, pipeMaterial)

    pipe.position.set(
      (start.x + end.x) / 2,
      (start.y + end.y) / 2,
      (start.z + end.z) / 2
    )

    if (dx !== 0 || dz !== 0) {
      pipe.rotation.y = Math.atan2(dz, dx)
    }
    if (dy !== 0) {
      pipe.rotation.z = Math.atan2(dy, Math.sqrt(dx * dx + dz * dz))
    }

    pipe.castShadow = true
    pipe.receiveShadow = true
    scene.add(pipe)
  }

  // 创建管道连接
  createPipe({ x: -15, y: 3, z: -15 }, { x: 0, y: 3, z: -20 })
  createPipe({ x: 15, y: 3, z: -15 }, { x: 0, y: 3, z: -20 })
  createPipe({ x: 0, y: 3, z: -20 }, { x: 0, y: 3, z: -5 })
  createPipe({ x: 0, y: 3, z: -5 }, { x: 0, y: 8, z: -5 })
  createPipe({ x: 0, y: 8, z: -5 }, { x: 0, y: 8, z: 5 })
  createPipe({ x: 0, y: 8, z: 5 }, { x: 10, y: 8, z: 5 })
  createPipe({ x: 0, y: 8, z: 5 }, { x: -10, y: 8, z: 5 })

  // 创建管道节点
  const junctionMaterial = new THREE.MeshStandardMaterial({ color: 0x475569 })
  const junction1 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), junctionMaterial)
  junction1.position.set(0, 3, -20)
  scene.add(junction1)

  const junction2 = new THREE.Mesh(new THREE.SphereGeometry(0.5, 16, 16), junctionMaterial)
  junction2.position.set(0, 8, 5)
  scene.add(junction2)
}

/**
 * 创建传感器设备
 * 在场景中创建多个传感器模型
 */
const createSensors = () => {
  const positions = [
    { x: -10, y: 6, z: 0, type: 'temperature' },
    { x: 10, y: 6, z: 0, type: 'pressure' },
    { x: 0, y: 6, z: 10, type: 'power' },
    { x: -8, y: 3, z: -10, type: 'flow' },
    { x: 8, y: 3, z: -10, type: 'level' }
  ]

  positions.forEach((pos, index) => {
    const group = new THREE.Group()

    // 底座
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.3, 0.4, 0.5, 16),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    )
    base.position.y = 0.25
    group.add(base)

    // 传感器主体
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.4, 0.6, 0.4),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4 })
    )
    body.position.y = 0.8
    body.castShadow = true
    group.add(body)

    // LED指示灯
    const led = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x22c55e, emissiveIntensity: 0.8 })
    )
    led.position.set(0, 1.15, 0)
    group.add(led)
    group.userData.led = led

    group.position.set(pos.x, pos.y, pos.z)
    group.userData = { deviceType: 'sensor', deviceId: `S${index + 1}`, sensorType: pos.type, led: led }
    scene.add(group)
    clickableObjects.push(group)
    devices.push({ id: `S${index + 1}`, mesh: group })
  })
}

/**
 * 创建控制面板
 * 显示设备状态的控制面板
 */
const createControlPanel = () => {
  // 面板主体
  const panel = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1.5, 0.3),
    new THREE.MeshStandardMaterial({ color: 0x1e293b })
  )
  panel.position.set(5, 4, 15.1)
  panel.castShadow = true
  scene.add(panel)

  // 显示屏
  const screen = new THREE.Mesh(
    new THREE.BoxGeometry(1.2, 0.8, 0.05),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.2, transparent: true, opacity: 0.9 })
  )
  screen.position.set(5, 4.3, 15.3)
  scene.add(screen)

  // 状态指示灯
  for (let i = 0; i < 4; i++) {
    const light = new THREE.Mesh(
      new THREE.SphereGeometry(0.05, 8, 8),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0x22c55e : 0xf59e0b, emissive: i % 2 === 0 ? 0x22c55e : 0xf59e0b, emissiveIntensity: 0.5 })
    )
    light.position.set(4.2 + i * 0.5, 3.5, 15.3)
    scene.add(light)
  }
}

/**
 * 创建电力线路
 * 电线杆和架空电线
 */
const createPowerLines = () => {
  const pylonPositions = [
    { x: -20, y: 0, z: -10 },
    { x: -25, y: 0, z: -10 },
    { x: 20, y: 0, z: -10 },
    { x: 25, y: 0, z: -10 }
  ]

  // 创建电线杆
  pylonPositions.forEach(pos => {
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1, 0.15, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x475569 })
    )
    pole.position.set(pos.x, 4, pos.z)
    pole.castShadow = true
    scene.add(pole)

    const crossarm = new THREE.Mesh(
      new THREE.BoxGeometry(4, 0.1, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x64748b })
    )
    crossarm.position.set(pos.x, 7.5, pos.z)
    scene.add(crossarm)
  })

  // 创建电线
  const wireGeometry = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(-20, 8, -10),
    new THREE.Vector3(-15, 3.5, -15),
    new THREE.Vector3(0, 3.5, -20),
    new THREE.Vector3(15, 3.5, -15),
    new THREE.Vector3(20, 8, -10)
  ])
  const wireMaterial = new THREE.LineBasicMaterial({ color: 0xf59e0b })
  const wire = new THREE.Line(wireGeometry, wireMaterial)
  scene.add(wire)
}

/**
 * 设置点击检测
 * 使用射线检测判断用户点击的对象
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
      while (clickedObject.parent && !clickedObject.userData.deviceId) {
        clickedObject = clickedObject.parent
      }

      if (clickedObject.userData.deviceId) {
        emit('device-click', clickedObject.userData.deviceId)
      }
    }
  })
}

/**
 * 处理窗口大小变化
 * 更新相机和渲染器尺寸
 */
const handleResize = () => {
  if (!container.value) return
  camera.aspect = container.value.clientWidth / container.value.clientHeight
  camera.updateProjectionMatrix()
  renderer.setSize(container.value.clientWidth, container.value.clientHeight)
}

/**
 * 动画循环
 * 更新场景中物体的状态并渲染
 */
const animate = () => {
  animationFrameId = requestAnimationFrame(animate)

  // 如果正在漫游模式
  if (isRoaming) {
    roamAngle += 0.002
    const radius = 40
    camera.position.x = Math.cos(roamAngle) * radius
    camera.position.z = Math.sin(roamAngle) * radius
    camera.position.y = 20 + Math.sin(roamAngle * 2) * 5
    camera.lookAt(0, 5, 0)
  }

  // 每2帧更新一次LED闪烁效果，减少计算量
  if (Date.now() % 2 === 0) {
    const intensity = 0.5 + Math.sin(Date.now() * 0.003) * 0.3
    devices.forEach(device => {
      if (device.mesh.userData.led) {
        const led = device.mesh.userData.led
        led.material.emissiveIntensity = intensity
      }
    })
  }

  // 只有当控制器有变化时才更新
  if (controls.enabled) {
    controls.update()
  }
  
  // 渲染场景
  renderer.render(scene, camera)
}

/**
 * 切换漫游模式
 * @param {boolean} roaming - 是否开启漫游
 */
const toggleRoam = (roaming) => {
  isRoaming = roaming
  controls.enabled = !roaming
}

/**
 * 重置相机位置
 */
const resetCamera = () => {
  isRoaming = false
  controls.enabled = true
  camera.position.set(30, 25, 30)
  controls.target.set(0, 0, 0)
  controls.update()
}

/**
 * 设置设备状态（更新LED颜色）
 * @param {string} deviceId - 设备ID
 * @param {string} status - 状态（normal/warning/error）
 */
const setDeviceStatus = (deviceId, status) => {
  const device = devices.find(d => d.id === deviceId)
  if (device && device.mesh.userData.led) {
    const led = device.mesh.userData.led
    switch (status) {
      case 'normal':
        led.material.color.setHex(0x22c55e)
        led.material.emissive.setHex(0x22c55e)
        break
      case 'warning':
        led.material.color.setHex(0xf59e0b)
        led.material.emissive.setHex(0xf59e0b)
        break
      case 'error':
        led.material.color.setHex(0xef4444)
        led.material.emissive.setHex(0xef4444)
        break
    }
  }
}

// 暴露方法给父组件
defineExpose({ toggleRoam, resetCamera, setDeviceStatus })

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