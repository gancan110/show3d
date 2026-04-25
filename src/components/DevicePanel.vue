<template>
  <div class="device-panel">
    <h2>设备监控</h2>
    <div class="devices-list">
      <div 
        v-for="device in devices" 
        :key="device.id" 
        class="device-card"
      >
        <h3>
          <span :class="['status', device.status]"></span>
          {{ device.name }}
        </h3>
        <div class="data-item">
          <span>状态</span>
          <span>{{ getStatusText(device.status) }}</span>
        </div>
        <div v-if="device.type === 'transformer'" class="transformer-data">
          <div class="data-item">
            <span>温度</span>
            <span>{{ device.temperature.toFixed(1) }}°C</span>
          </div>
          <div class="data-item">
            <span>压力</span>
            <span>{{ device.pressure.toFixed(2) }} MPa</span>
          </div>
          <div class="data-item">
            <span>功率</span>
            <span>{{ device.power.toFixed(0) }} kW</span>
          </div>
        </div>
        <div v-else-if="device.type === 'sensor'" class="sensor-data">
          <div class="data-item">
            <span>数值</span>
            <span>{{ device.value.toFixed(1) }} {{ getSensorUnit(device.sensorType) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
/**
 * 设备监控面板组件
 * 显示设备列表及其实时数据
 */

// 定义组件属性
defineProps({
  /**
   * 设备列表
   * @type {Array}
   * @required
   */
  devices: {
    type: Array,
    required: true
  }
})

/**
 * 将状态码转换为中文状态文本
 * @param {string} status - 状态码（normal/warning/error）
 * @returns {string} 中文状态文本
 */
const getStatusText = (status) => {
  switch (status) {
    case 'normal': return '正常'
    case 'warning': return '预警'
    case 'error': return '故障'
    default: return '未知'
  }
}

/**
 * 根据传感器类型获取单位
 * @param {string} type - 传感器类型
 * @returns {string} 单位字符串
 */
const getSensorUnit = (type) => {
  switch (type) {
    case 'temperature': return '°C'      // 温度
    case 'pressure': return 'MPa'       // 压力
    case 'power': return 'kW'           // 功率
    case 'flow': return 'm³/h'         // 流量
    case 'level': return '%'            // 液位百分比
    default: return ''
  }
}
</script>

<style scoped>
.device-panel {
  position: absolute;
  top: 80px;
  left: 20px;
  width: 280px;
  background: rgba(15, 23, 42, 0.9);
  border-radius: 12px;
  padding: 20px;
  color: white;
  z-index: 100;
}

.device-panel h2 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #06b6d4;
}

.devices-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.device-card {
  background: rgba(30, 41, 59, 0.8);
  border-radius: 8px;
  padding: 12px;
}

.device-card h3 {
  font-size: 14px;
  margin-bottom: 8px;
  color: #f1f5f9;
  display: flex;
  align-items: center;
}

.status {
  display: inline-block;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  margin-right: 8px;
}

.status.normal {
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.status.warning {
  background: #f59e0b;
  box-shadow: 0 0 8px #f59e0b;
}

.status.error {
  background: #ef4444;
  box-shadow: 0 0 8px #ef4444;
  animation: blink 1s infinite;
}

@keyframes blink {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
}

.data-item {
  display: flex;
  justify-content: space-between;
  margin: 4px 0;
  font-size: 12px;
  color: #94a3b8;
}
</style>