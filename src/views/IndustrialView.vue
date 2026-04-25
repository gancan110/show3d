<template>
  <div class="industrial-view">
    <IndustrialScene 
      ref="sceneRef"
      @device-click="handleDeviceClick"
    />
    <DevicePanel :devices="devices" />
    <AlarmPanel :alarms="alarms" @acknowledge="acknowledgeAlarm" />
    <ControlPanel 
      :isRoaming="isRoaming"
      @toggle-roam="toggleRoam"
      @reset-camera="resetCamera"
      @trigger-alarm="triggerTestAlarm"
    />
    <StatusLegend />
    <DeviceInfoOverlay 
      v-if="selectedDevice"
      :device="selectedDevice"
      @close="selectedDevice = null"
    />
  </div>
</template>

<script setup>
/**
 * 智慧园区视图组件
 * 包含3D场景和相关UI面板
 */

import { ref, onMounted, onUnmounted } from 'vue'
import IndustrialScene from '../scenes/IndustrialScene.vue'
import DevicePanel from '../components/DevicePanel.vue'
import AlarmPanel from '../components/AlarmPanel.vue'
import ControlPanel from '../components/ControlPanel.vue'
import StatusLegend from '../components/StatusLegend.vue'
import DeviceInfoOverlay from '../components/DeviceInfoOverlay.vue'
import { DataManager } from '../stores/dataManager'

// 场景引用
const sceneRef = ref(null)

// 响应式状态
const devices = ref([])
const alarms = ref([])
const isRoaming = ref(false)
const selectedDevice = ref(null)

// 创建数据管理器实例
const dataManager = new DataManager()

/**
 * 数据更新回调
 * @param {Array} updatedDevices - 更新后的设备列表
 */
dataManager.onDataUpdate = (updatedDevices) => {
  devices.value = updatedDevices
  if (sceneRef.value) {
    updatedDevices.forEach(device => {
      sceneRef.value.setDeviceStatus(device.id, device.status)
    })
  }
}

/**
 * 报警更新回调
 * @param {Array} updatedAlarms - 更新后的报警列表
 */
dataManager.onAlarmUpdate = (updatedAlarms) => {
  alarms.value = updatedAlarms
}

/**
 * 处理设备点击事件
 * @param {string} deviceId - 设备ID
 */
const handleDeviceClick = (deviceId) => {
  const device = dataManager.getDeviceById(deviceId)
  if (device) {
    selectedDevice.value = device
    setTimeout(() => {
      selectedDevice.value = null
    }, 3000)
  }
}

/**
 * 切换漫游状态
 */
const toggleRoam = () => {
  isRoaming.value = !isRoaming.value
  if (sceneRef.value) {
    sceneRef.value.toggleRoam(isRoaming.value)
  }
}

/**
 * 重置相机位置
 */
const resetCamera = () => {
  isRoaming.value = false
  if (sceneRef.value) {
    sceneRef.value.resetCamera()
  }
}

/**
 * 触发测试报警
 */
const triggerTestAlarm = () => {
  const allDevices = dataManager.getAllDevices()
  const randomDevice = allDevices[Math.floor(Math.random() * allDevices.length)]
  dataManager.triggerAlarm(randomDevice.id)
}

/**
 * 确认报警
 * @param {number} alarmId - 报警ID
 */
const acknowledgeAlarm = (alarmId) => {
  dataManager.acknowledgeAlarm(alarmId)
}

// 动画帧ID
let animationFrameId = null
// 时间计数器
let timeCounter = 0

/**
 * 动画循环
 */
const animate = (timestamp) => {
  // 限制数据更新频率，每16ms更新一次（约60fps）
  if (timestamp - timeCounter > 16) {
    dataManager.update(0.016)
    timeCounter = timestamp
  }
  animationFrameId = requestAnimationFrame(animate)
}

/**
 * 组件挂载时初始化
 */
onMounted(async () => {
  await dataManager.initialize()
  alarms.value = dataManager.getAlarms()
  animationFrameId = requestAnimationFrame(animate)
})

/**
 * 组件卸载时清理
 */
onUnmounted(() => {
  if (animationFrameId) {
    cancelAnimationFrame(animationFrameId)
  }
})
</script>

<style scoped>
.industrial-view {
  width: 100%;
  height: 100%;
  position: relative;
}
</style>