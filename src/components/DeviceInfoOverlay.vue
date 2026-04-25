<template>
  <div class="device-overlay" @click="$emit('close')">
    <div class="overlay-content" @click.stop>
      <h3>{{ device.name }}</h3>
      <div class="info-row">
        <span class="label">状态</span>
        <span :class="['status-badge', device.status]">{{ getStatusText(device.status) }}</span>
      </div>
      <div v-if="device.type === 'transformer'" class="transformer-info">
        <div class="info-row">
          <span class="label">温度</span>
          <span>{{ device.temperature.toFixed(1) }}°C</span>
        </div>
        <div class="info-row">
          <span class="label">压力</span>
          <span>{{ device.pressure.toFixed(2) }} MPa</span>
        </div>
        <div class="info-row">
          <span class="label">功率</span>
          <span>{{ device.power.toFixed(0) }} kW</span>
        </div>
      </div>
      <div v-else-if="device.type === 'sensor'" class="sensor-info">
        <div class="info-row">
          <span class="label">类型</span>
          <span>{{ getSensorTypeName(device.sensorType) }}</span>
        </div>
        <div class="info-row">
          <span class="label">数值</span>
          <span>{{ device.value.toFixed(1) }} {{ getSensorUnit(device.sensorType) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  device: {
    type: Object,
    required: true
  }
})

defineEmits(['close'])

const getStatusText = (status) => {
  switch (status) {
    case 'normal': return '正常'
    case 'warning': return '预警'
    case 'error': return '故障'
    default: return '未知'
  }
}

const getSensorTypeName = (type) => {
  switch (type) {
    case 'temperature': return '温度传感器'
    case 'pressure': return '压力传感器'
    case 'power': return '功率传感器'
    case 'flow': return '流量传感器'
    case 'level': return '液位传感器'
    default: return '传感器'
  }
}

const getSensorUnit = (type) => {
  switch (type) {
    case 'temperature': return '°C'
    case 'pressure': return 'MPa'
    case 'power': return 'kW'
    case 'flow': return 'm³/h'
    case 'level': return '%'
    default: return ''
  }
}
</script>

<style scoped>
.device-overlay {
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
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.overlay-content {
  background: rgba(15, 23, 42, 0.95);
  border-radius: 16px;
  padding: 30px 40px;
  color: white;
  min-width: 300px;
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from { transform: translateY(-20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.overlay-content h3 {
  font-size: 20px;
  margin-bottom: 20px;
  color: #06b6d4;
  text-align: center;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 10px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.info-row:last-child {
  border-bottom: none;
}

.label {
  color: #94a3b8;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
}

.status-badge.normal {
  background: rgba(34, 197, 94, 0.2);
  color: #22c55e;
}

.status-badge.warning {
  background: rgba(245, 158, 11, 0.2);
  color: #f59e0b;
}

.status-badge.error {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}
</style>