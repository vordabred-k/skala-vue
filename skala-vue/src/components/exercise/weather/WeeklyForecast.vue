<script setup>
import { computed } from 'vue'
import { useConfigStore } from '../../../stores/configStore'
import WeatherIcon from './WeatherIcon.vue'

// [요구사항 2] 오늘부터 6일 뒤까지 7일치 주간 예보.
// el-calendar(range 모드)로 시도했으나 월 경계를 넘으면 대부분의 셀이 빈 채로 렌더링되고
// 글래스 테마 오버라이드도 내부 DOM 구조 때문에 제대로 먹지 않아 가독성이 심하게 떨어졌다.
// 그래서 이미 있는 hourly-list 와 같은 가로 스트립 형태의 커스텀 레이아웃으로 대체한다.
const props = defineProps({
  weekly: { type: Array, required: true },
})

const configStore = useConfigStore()

const weekdayLabels = ['일', '월', '화', '수', '목', '금', '토']

const today = new Date()
today.setHours(0, 0, 0, 0)

const days = computed(() =>
  props.weekly.map((entry) => {
    const date = new Date(today)
    date.setDate(date.getDate() + entry.offset)
    return {
      ...entry,
      dateNum: date.getDate(),
      weekday: weekdayLabels[date.getDay()],
      isToday: entry.offset === 0,
    }
  }),
)
</script>

<template>
  <div class="weekly-row">
    <div v-for="day in days" :key="day.offset" class="weekly-item" :class="{ 'is-today': day.isToday }">
      <p class="weekly-weekday">{{ day.isToday ? '오늘' : day.weekday }}</p>
      <p class="weekly-date">{{ day.dateNum }}일</p>
      <div class="weekly-icon"><WeatherIcon :type="day.icon" :size="24" /></div>
      <p class="weekly-temp">
        <span class="max">{{ configStore.toDisplayTemp(day.tempMax) }}°</span>
        <span class="min">{{ configStore.toDisplayTemp(day.tempMin) }}°</span>
      </p>
      <p class="weekly-rain" v-if="day.rain > 0">💧{{ day.rain }}%</p>
    </div>
  </div>
</template>

<style scoped>
.weekly-row {
  display: flex;
  gap: 8px;
  overflow-x: auto;
}

.weekly-item {
  flex: 1;
  min-width: 84px;
  padding: 16px 8px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  text-align: center;
  color: #ffffff;
}

.weekly-item.is-today {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.4);
}

.weekly-weekday {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.65);
}

.weekly-date {
  margin: 2px 0 0;
  font-size: 13px;
  font-weight: 600;
}

.weekly-icon {
  display: flex;
  justify-content: center;
  margin: 10px 0;
}

.weekly-temp {
  margin: 0;
  display: flex;
  justify-content: center;
  gap: 6px;
  font-size: 13px;
}

.weekly-temp .max {
  font-weight: 700;
}

.weekly-temp .min {
  color: rgba(255, 255, 255, 0.6);
}

.weekly-rain {
  margin: 6px 0 0;
  font-size: 11px;
  color: #bbdefb;
}

@media (max-width: 720px) {
  .weekly-item {
    min-width: 68px;
    padding: 12px 6px;
  }
}
</style>
