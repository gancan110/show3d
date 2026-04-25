import * as THREE from 'three'

export class IndustrialScene {
  constructor(scene) {
    this.scene = scene
    this.devices = []
    this.meshes = {}
    this.onDeviceClick = null
    this.clickableObjects = []
    this.init()
  }
  
  init() {
    this.createFloor()
    this.createFactoryBuilding()
    this.createTransformers()
    this.createPipes()
    this.createSensors()
    this.createControlPanel()
    this.createPowerLines()
    this.setupClickDetection()
  }
  
  createFloor() {
    const geometry = new THREE.PlaneGeometry(80, 80)
    const material = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.8,
      metalness: 0.2
    })
    const floor = new THREE.Mesh(geometry, material)
    floor.rotation.x = -Math.PI / 2
    floor.receiveShadow = true
    floor.name = 'floor'
    this.scene.add(floor)
    
    const gridHelper = new THREE.GridHelper(80, 40, 0x334155, 0x1e293b)
    this.scene.add(gridHelper)
  }
  
  createFactoryBuilding() {
    const buildingGroup = new THREE.Group()
    
    const wallGeometry = new THREE.BoxGeometry(40, 8, 30)
    const wallMaterial = new THREE.MeshStandardMaterial({ color: 0x334155 })
    const mainBuilding = new THREE.Mesh(wallGeometry, wallMaterial)
    mainBuilding.position.set(0, 4, 0)
    mainBuilding.castShadow = true
    mainBuilding.receiveShadow = true
    buildingGroup.add(mainBuilding)
    
    const roofGeometry = new THREE.BoxGeometry(42, 2, 32)
    const roofMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b })
    const roof = new THREE.Mesh(roofGeometry, roofMaterial)
    roof.position.set(0, 9, 0)
    roof.castShadow = true
    buildingGroup.add(roof)
    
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
      buildingGroup.add(windowMesh)
    }
    
    this.scene.add(buildingGroup)
  }
  
  createTransformers() {
    const transformerPositions = [
      { x: -15, y: 0, z: -15 },
      { x: 15, y: 0, z: -15 },
      { x: 0, y: 0, z: -20 }
    ]
    
    transformerPositions.forEach((pos, index) => {
      const transformerGroup = new THREE.Group()
      
      const baseGeometry = new THREE.BoxGeometry(4, 0.5, 3)
      const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x475569 })
      const base = new THREE.Mesh(baseGeometry, baseMaterial)
      base.position.y = 0.25
      base.castShadow = true
      transformerGroup.add(base)
      
      const tankGeometry = new THREE.CylinderGeometry(1.2, 1.2, 3, 32)
      const tankMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x1e40af,
        metalness: 0.7,
        roughness: 0.3
      })
      const tank = new THREE.Mesh(tankGeometry, tankMaterial)
      tank.position.y = 2
      tank.castShadow = true
      transformerGroup.add(tank)
      
      const topGeometry = new THREE.CylinderGeometry(1, 1, 0.5, 32)
      const topMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b })
      const top = new THREE.Mesh(topGeometry, topMaterial)
      top.position.y = 3.75
      transformerGroup.add(top)
      
      const coilGeometry = new THREE.TorusGeometry(0.8, 0.15, 16, 32)
      const coilMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xf59e0b,
        metalness: 0.9,
        roughness: 0.2
      })
      const coil1 = new THREE.Mesh(coilGeometry, coilMaterial)
      coil1.rotation.x = Math.PI / 2
      coil1.position.set(0, 1.5, 0)
      transformerGroup.add(coil1)
      
      const coil2 = new THREE.Mesh(coilGeometry, coilMaterial)
      coil2.rotation.x = Math.PI / 2
      coil2.position.set(0, 2.5, 0)
      transformerGroup.add(coil2)
      
      transformerGroup.position.set(pos.x, pos.y, pos.z)
      transformerGroup.name = `transformer-${index + 1}`
      transformerGroup.userData = { deviceType: 'transformer', deviceId: `T${index + 1}` }
      
      this.scene.add(transformerGroup)
      this.clickableObjects.push(transformerGroup)
      this.devices.push({ id: `T${index + 1}`, mesh: transformerGroup })
    })
  }
  
  createPipes() {
    const pipeMaterial = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.8,
      roughness: 0.4
    })
    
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
        const angle = Math.atan2(dz, dx)
        pipe.rotation.y = angle
      }
      if (dy !== 0) {
        const elevation = Math.atan2(dy, Math.sqrt(dx * dx + dz * dz))
        pipe.rotation.z = elevation
      }
      
      pipe.castShadow = true
      pipe.receiveShadow = true
      this.scene.add(pipe)
    }
    
    createPipe({ x: -15, y: 3, z: -15 }, { x: 0, y: 3, z: -20 })
    createPipe({ x: 15, y: 3, z: -15 }, { x: 0, y: 3, z: -20 })
    createPipe({ x: 0, y: 3, z: -20 }, { x: 0, y: 3, z: -5 })
    createPipe({ x: 0, y: 3, z: -5 }, { x: 0, y: 8, z: -5 })
    createPipe({ x: 0, y: 8, z: -5 }, { x: 0, y: 8, z: 5 })
    createPipe({ x: 0, y: 8, z: 5 }, { x: 10, y: 8, z: 5 })
    createPipe({ x: 0, y: 8, z: 5 }, { x: -10, y: 8, z: 5 })
    
    const pipeJunctionGeometry = new THREE.SphereGeometry(0.5, 16, 16)
    const junctionMaterial = new THREE.MeshStandardMaterial({ color: 0x475569 })
    const junction1 = new THREE.Mesh(pipeJunctionGeometry, junctionMaterial)
    junction1.position.set(0, 3, -20)
    this.scene.add(junction1)
    
    const junction2 = new THREE.Mesh(pipeJunctionGeometry, junctionMaterial)
    junction2.position.set(0, 8, 5)
    this.scene.add(junction2)
  }
  
  createSensors() {
    const sensorPositions = [
      { x: -10, y: 6, z: 0, type: 'temperature' },
      { x: 10, y: 6, z: 0, type: 'pressure' },
      { x: 0, y: 6, z: 10, type: 'power' },
      { x: -8, y: 3, z: -10, type: 'flow' },
      { x: 8, y: 3, z: -10, type: 'level' }
    ]
    
    sensorPositions.forEach((pos, index) => {
      const sensorGroup = new THREE.Group()
      
      const baseGeometry = new THREE.CylinderGeometry(0.3, 0.4, 0.5, 16)
      const baseMaterial = new THREE.MeshStandardMaterial({ color: 0x475569 })
      const base = new THREE.Mesh(baseGeometry, baseMaterial)
      base.position.y = 0.25
      sensorGroup.add(base)
      
      const bodyGeometry = new THREE.BoxGeometry(0.4, 0.6, 0.4)
      const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0x06b6d4 })
      const body = new THREE.Mesh(bodyGeometry, bodyMaterial)
      body.position.y = 0.8
      body.castShadow = true
      sensorGroup.add(body)
      
      const ledGeometry = new THREE.SphereGeometry(0.08, 8, 8)
      const ledMaterial = new THREE.MeshStandardMaterial({ 
        color: 0x22c55e,
        emissive: 0x22c55e,
        emissiveIntensity: 0.8
      })
      const led = new THREE.Mesh(ledGeometry, ledMaterial)
      led.position.set(0, 1.15, 0)
      sensorGroup.add(led)
      sensorGroup.userData.led = led
      
      sensorGroup.position.set(pos.x, pos.y, pos.z)
      sensorGroup.name = `sensor-${index + 1}`
      sensorGroup.userData = { 
        deviceType: 'sensor', 
        deviceId: `S${index + 1}`,
        sensorType: pos.type,
        led: led
      }
      
      this.scene.add(sensorGroup)
      this.clickableObjects.push(sensorGroup)
      this.devices.push({ id: `S${index + 1}`, mesh: sensorGroup })
    })
  }
  
  createControlPanel() {
    const panelGroup = new THREE.Group()
    
    const panelGeometry = new THREE.BoxGeometry(2, 1.5, 0.3)
    const panelMaterial = new THREE.MeshStandardMaterial({ color: 0x1e293b })
    const panel = new THREE.Mesh(panelGeometry, panelMaterial)
    panel.position.set(5, 4, 15.1)
    panel.castShadow = true
    panelGroup.add(panel)
    
    const screenGeometry = new THREE.BoxGeometry(1.2, 0.8, 0.05)
    const screenMaterial = new THREE.MeshStandardMaterial({ 
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.2,
      transparent: true,
      opacity: 0.9
    })
    const screen = new THREE.Mesh(screenGeometry, screenMaterial)
    screen.position.set(5, 4.3, 15.3)
    panelGroup.add(screen)
    
    for (let i = 0; i < 4; i++) {
      const lightGeometry = new THREE.SphereGeometry(0.05, 8, 8)
      const lightMaterial = new THREE.MeshStandardMaterial({ 
        color: i % 2 === 0 ? 0x22c55e : 0xf59e0b,
        emissive: i % 2 === 0 ? 0x22c55e : 0xf59e0b,
        emissiveIntensity: 0.5
      })
      const light = new THREE.Mesh(lightGeometry, lightMaterial)
      light.position.set(4.2 + i * 0.5, 3.5, 15.3)
      panelGroup.add(light)
    }
    
    this.scene.add(panelGroup)
  }
  
  createPowerLines() {
    const lineMaterial = new THREE.MeshStandardMaterial({ color: 0xf59e0b })
    
    const pylonPositions = [
      { x: -20, y: 0, z: -10 },
      { x: -25, y: 0, z: -10 },
      { x: 20, y: 0, z: -10 },
      { x: 25, y: 0, z: -10 }
    ]
    
    pylonPositions.forEach(pos => {
      const pylonGroup = new THREE.Group()
      
      const poleGeometry = new THREE.CylinderGeometry(0.1, 0.15, 8, 8)
      const poleMaterial = new THREE.MeshStandardMaterial({ color: 0x475569 })
      const pole = new THREE.Mesh(poleGeometry, poleMaterial)
      pole.position.set(pos.x, 4, pos.z)
      pole.castShadow = true
      pylonGroup.add(pole)
      
      const crossarmGeometry = new THREE.BoxGeometry(4, 0.1, 0.1)
      const crossarmMaterial = new THREE.MeshStandardMaterial({ color: 0x64748b })
      const crossarm = new THREE.Mesh(crossarmGeometry, crossarmMaterial)
      crossarm.position.set(pos.x, 7.5, pos.z)
      pylonGroup.add(crossarm)
      
      this.scene.add(pylonGroup)
    })
    
    const wireGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-20, 8, -10),
      new THREE.Vector3(-15, 3.5, -15),
      new THREE.Vector3(0, 3.5, -20),
      new THREE.Vector3(15, 3.5, -15),
      new THREE.Vector3(20, 8, -10)
    ])
    const wireMaterial = new THREE.LineBasicMaterial({ color: 0xf59e0b, linewidth: 2 })
    const wire = new THREE.Line(wireGeometry, wireMaterial)
    this.scene.add(wire)
  }
  
  setupClickDetection() {
    const raycaster = new THREE.Raycaster()
    const mouse = new THREE.Vector2()
    
    window.addEventListener('click', (event) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1
      
      raycaster.setFromCamera(mouse, this.scene.children[0].parent.camera || this.scene.userData.camera)
      
      const intersects = raycaster.intersectObjects(this.clickableObjects, true)
      
      if (intersects.length > 0) {
        let clickedObject = intersects[0].object
        while (clickedObject.parent && !clickedObject.userData.deviceId) {
          clickedObject = clickedObject.parent
        }
        
        if (clickedObject.userData.deviceId && this.onDeviceClick) {
          this.onDeviceClick({ id: clickedObject.userData.deviceId })
        }
      }
    })
  }
  
  update(delta) {
    this.devices.forEach(device => {
      const mesh = device.mesh
      if (mesh.userData.led) {
        const led = mesh.userData.led
        led.material.emissiveIntensity = 0.5 + Math.sin(Date.now() * 0.003) * 0.3
      }
    })
  }
  
  setDeviceStatus(deviceId, status) {
    const device = this.devices.find(d => d.id === deviceId)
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
  
  getAllDevices() {
    return this.devices.map(d => d.id)
  }
}