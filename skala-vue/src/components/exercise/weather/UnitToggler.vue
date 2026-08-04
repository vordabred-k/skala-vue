<script setup>
import { useConfigStore } from '../../../stores/configStore'

const configStore = useConfigStore()
</script>

<template>
  <div class="unit-toggler">
    <span class="unit-label">단위</span>
    <div class="unit-buttons">
      <button
        type="button"
        :class="{ on: !configStore.isFahrenheit }"
        @click="configStore.setUnit('celsius')"
      >
        °C
      </button>
      <button
        type="button"
        :class="{ on: configStore.isFahrenheit }"
        @click="configStore.setUnit('fahrenheit')"
      >
        °F
      </button>
    </div>
  </div>
</template>

<style scoped>
.unit-toggler {
  display: flex;
  align-items: center;
  gap: 8px;
}

.unit-label {
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #999999;
}

.unit-buttons {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: #f2f2f2;
  border-radius: 4px;
}

.unit-buttons button {
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 12px;
  color: #777777;
  cursor: pointer;
}

.unit-buttons button.on {
  background: #010120;
  color: #ffffff;
}
</style>
