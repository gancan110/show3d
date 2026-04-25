<template>
  <div class="status-legend">
    <div class="legend-item">
      <div class="legend-color normal"></div>
      <span>正常运行</span>
    </div>
    <div class="legend-item">
      <div class="legend-color warning"></div>
      <span>预警状态</span>
    </div>
    <div class="legend-item">
      <div class="legend-color error"></div>
      <span>故障报警</span>
    </div>
  </div>
</template>

<script setup>
</script>

<style scoped>
.status-legend {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(15, 23, 42, 0.9);
  border-radius: 8px;
  padding: 12px;
  color: white;
  font-size: 12px;
  z-index: 100;
}

.legend-item {
  display: flex;
  align-items: center;
  margin-bottom: 5px;
}

.legend-item:last-child {
  margin-bottom: 0;
}

.legend-color {
  width: 15px;
  height: 15px;
  border-radius: 3px;
  margin-right: 8px;
}

.legend-color.normal {
  background: #22c55e;
}

.legend-color.warning {
  background: #f59e0b;
}

.legend-color.error {
  background: #ef4444;
}
</style>