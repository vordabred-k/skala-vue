<script setup>
// 이모지 대신 쓰는 미니멀 선(stroke) 스타일 날씨 아이콘 세트.
// 범용 UI 아이콘(검색/새로고침/위치 등)은 @element-plus/icons-vue를 쓰고,
// 날씨 상태처럼 그 세트에 없는 의미의 아이콘만 여기서 직접 그린다.
defineProps({
  type: {
    type: String,
    required: true,
    validator: (value) =>
      ['sunny', 'cloudy', 'rainy', 'snowy', 'heatwave', 'typhoon', 'monsoon', 'cool'].includes(value),
  },
  size: { type: [Number, String], default: 20 },
})
</script>

<template>
  <svg
    class="weather-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.7"
    stroke-linecap="round"
    stroke-linejoin="round"
  >
    <template v-if="type === 'sunny'">
      <circle cx="12" cy="12" r="4" />
      <line x1="12" y1="2" x2="12" y2="4.2" />
      <line x1="12" y1="19.8" x2="12" y2="22" />
      <line x1="2" y1="12" x2="4.2" y2="12" />
      <line x1="19.8" y1="12" x2="22" y2="12" />
      <line x1="4.5" y1="4.5" x2="6" y2="6" />
      <line x1="18" y1="18" x2="19.5" y2="19.5" />
      <line x1="4.5" y1="19.5" x2="6" y2="18" />
      <line x1="18" y1="6" x2="19.5" y2="4.5" />
    </template>

    <template v-else-if="type === 'cloudy'">
      <path d="M7 18a4 4 0 0 1-.4-7.98 5 5 0 0 1 9.63-1.79A4.5 4.5 0 0 1 17 18H7z" />
    </template>

    <template v-else-if="type === 'rainy'">
      <path d="M7 15a4 4 0 0 1-.4-7.98 5 5 0 0 1 9.63-1.79A4.5 4.5 0 0 1 17 15H7z" />
      <line x1="8.5" y1="18" x2="7.5" y2="21" />
      <line x1="12" y1="18" x2="11" y2="21" />
      <line x1="15.5" y1="18" x2="14.5" y2="21" />
    </template>

    <template v-else-if="type === 'snowy'">
      <path d="M7 15a4 4 0 0 1-.4-7.98 5 5 0 0 1 9.63-1.79A4.5 4.5 0 0 1 17 15H7z" />
      <circle cx="8" cy="19.3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="12" cy="20.3" r="0.9" fill="currentColor" stroke="none" />
      <circle cx="16" cy="19.3" r="0.9" fill="currentColor" stroke="none" />
    </template>

    <template v-else-if="type === 'monsoon'">
      <path d="M4 12a8 8 0 0 1 16 0H4z" />
      <line x1="12" y1="12" x2="12" y2="19.5" />
      <path d="M12 19.5a2.6 2.6 0 0 1-2.6 2.6" />
    </template>

    <template v-else-if="type === 'heatwave'">
      <path d="M13 14.2V6a2 2 0 1 0-4 0v8.2a4 4 0 1 0 4 0z" />
      <path d="M17.5 8c.9.9.9 2.3 0 3.2" />
      <path d="M19.7 6c1.7 1.7 1.7 4.5 0 6.2" />
    </template>

    <template v-else-if="type === 'cool'">
      <path d="M13 14.2V6a2 2 0 1 0-4 0v8.2a4 4 0 1 0 4 0z" />
    </template>

    <template v-else-if="type === 'typhoon'">
      <path
        d="M12 4a8 8 0 1 0 7.5 10.7M12 8a4.2 4.2 0 1 0 3.8 6M12 12a1.6 1.6 0 1 0 1.4 2.3"
      />
    </template>
  </svg>
</template>

<style scoped>
.weather-icon {
  display: inline-block;
  vertical-align: middle;
  flex-shrink: 0;
}
</style>
