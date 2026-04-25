<template>
  <div class="control-panel">
    <button 
      class="control-btn" 
      :class="{ active: isRoaming }"
      @click="$emit('toggle-roam')"
    >
      {{ isRoaming ? '停止漫游' : '开始漫游' }}
    </button>
    <button class="control-btn" @click="$emit('reset-camera')">
      重置视角
    </button>
    <button class="control-btn alarm-btn" @click="$emit('trigger-alarm')">
      触发测试报警
    </button>
  </div>
</template>

<script setup>
defineProps({
  isRoaming: {
    type: Boolean,
    default: false
  }
})

defineEmits(['toggle-roam', 'reset-camera', 'trigger-alarm'])
</script>

<style scoped>
.control-panel {
  position: absolute;
  bottom: 20px;
  left: 20px;
  background: rgba(15, 23, 42, 0.9);
  border-radius: 12px;
  padding: 15px;
  display: flex;
  gap: 10px;
  z-index: 100;
}

.control-btn {
  background: #1e40af;
  border: none;
  color: white;
  padding: 10px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.3s ease;
}

.control-btn:hover {
  background: #1e3a8a;
  transform: translateY(-2px);
}

.control-btn.active {
  background: #06b6d4;
}

.alarm-btn {
  background: #ef4444;
}

.alarm-btn:hover {
  background: #dc2626;
}
</style>