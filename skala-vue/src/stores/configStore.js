import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

// 날씨 단위(섭씨/화씨) 설정을 앱 전역에서 공유하는 store
export const useConfigStore = defineStore('config', () => {
  // 'celsius' | 'fahrenheit'
  const unit = ref('celsius')

  const isFahrenheit = computed(() => unit.value === 'fahrenheit')
  const unitSuffix = computed(() => (isFahrenheit.value ? '°F' : '°C'))

  function setUnit(newUnit) {
    unit.value = newUnit
  }

  // Mock Data 는 섭씨 기준으로 저장되어 있으므로, 표시 시점에 선택된 단위로 변환
  function toDisplayTemp(celsiusTemp) {
    if (isFahrenheit.value) {
      return Math.round(celsiusTemp * (9 / 5) + 32)
    }
    return celsiusTemp
  }

  return { unit, isFahrenheit, unitSuffix, setUnit, toDisplayTemp }
})
