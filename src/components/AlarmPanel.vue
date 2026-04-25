<template>
  <div class="alarm-panel">
    <h2>⚠️ 故障报警</h2>
    <div class="alarms-list">
      <div v-if="alarms.length === 0" class="no-alarms">
        <span class="check-icon">✓</span>
        <p>暂无报警信息</p>
      </div>
      <div 
        v-for="alarm in alarms" 
        :key="alarm.id" 
        class="alarm-item"
        :class="{ acknowledged: alarm.acknowledged }"
        @click="$emit('acknowledge', alarm.id)"
      >
        <div class="alarm-title">{{ alarm.title }}</div>
        <div class="alarm-message">{{ alarm.message }}</div>
        <div class="alarm-time">{{ alarm.time }}</div>
        <div v-if="alarm.acknowledged" class="ack-badge">已确认</div>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  alarms: {
    type: Array,
    required: true
  }
})

defineEmits(['acknowledge'])
</script>

<style scoped>
.alarm-panel {
  position: absolute;
  top: 80px;
  right: 20px;
  width: 300px;
  background: rgba(15, 23, 42, 0.9);
  border-radius: 12px;
  padding: 20px;
  color: white;
  z-index: 100;
  max-height: 400px;
  overflow-y: auto;
}

.alarm-panel h2 {
  font-size: 18px;
  margin-bottom: 15px;
  color: #ef4444;
}

.alarms-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.no-alarms {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 20px;
  color: #22c55e;
}

.check-icon {
  font-size: 32px;
  margin-bottom: 8px;
}

.alarm-item {
  background: rgba(239, 68, 68, 0.2);
  border-left: 3px solid #ef4444;
  padding: 10px;
  border-radius: 0 8px 8px 0;
  cursor: pointer;
  transition: all 0.3s ease;
  position: relative;
}

.alarm-item:hover {
  background: rgba(239, 68, 68, 0.3);
}

.alarm-item.acknowledged {
  background: rgba(239, 68, 68, 0.1);
  opacity: 0.6;
}

.alarm-title {
  font-weight: bold;
  color: #ef4444;
  margin-bottom: 4px;
}

.alarm-message {
  font-size: 12px;
  color: #94a3b8;
  margin-bottom: 4px;
}

.alarm-time {
  font-size: 11px;
  color: #64748b;
}

.ack-badge {
  position: absolute;
  top: 5px;
  right: 5px;
  background: #22c55e;
  color: white;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 10px;
}
</style>