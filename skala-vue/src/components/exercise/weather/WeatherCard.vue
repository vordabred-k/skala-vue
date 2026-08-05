<script setup>
import { useConfigStore } from '../../../stores/configStore'
import WeatherIcon from './WeatherIcon.vue'

// [과제 요구사항 4] 선택된 도시 객체를 props 로 전달받아 표시
const props = defineProps({
  city: { type: Object, required: true },
  selected: { type: Boolean, default: false },
})

// [과제 요구사항 4] 카드 선택(select-card), 상세보기(click-detail)를 부모에게 전달
const emit = defineEmits(['select-card', 'click-detail'])

const onSelect = () => emit('select-card', props.city)
const onDetail = () => emit('click-detail', props.city)

// [Pinia 과제 요구사항 3] 선택된 단위(섭씨/화씨)에 맞춰 기온 표시
const configStore = useConfigStore()
</script>

<template>
  <article class="weather-card" :class="{ 'is-selected': selected }" @click="onSelect">
    <div class="card-top">
      <div>
        <h3 class="card-name">{{ city.name }}</h3>
        <p class="card-status">{{ city.status }}</p>
      </div>
      <p class="card-temp">
        {{ configStore.toDisplayTemp(city.temp) }}<span>{{ configStore.unitSuffix }}</span>
      </p>
    </div>

    <div class="card-bottom">
      <span v-if="city.temp >= 25" class="badge hot">
        <WeatherIcon type="heatwave" :size="14" />
        더움 (25도 이상)
      </span>
      <span v-else class="badge cool">
        <WeatherIcon type="cool" :size="14" />
        선선함 (25도 미만)
      </span>
      <button class="btn-detail" @click.stop="onDetail">상세보기</button>
    </div>
  </article>
</template>

<style scoped>
.weather-card {
  padding: 22px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
  background: #ffffff;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background 0.15s ease;
}

.weather-card:hover {
  border-color: #c9c9c9;
}

.weather-card.is-selected {
  border-color: #010120;
  background: #fafafc;
}

.card-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.card-name {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.card-status {
  margin: 4px 0 0;
  font-size: 13px;
  color: #999999;
}

.card-temp {
  margin: 0;
  font-size: 34px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
}

.card-temp span {
  font-size: 15px;
  font-weight: 400;
  color: #999999;
  letter-spacing: 0;
}

.card-bottom {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: 22px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 10px;
  border-radius: 4px;
  font-size: 12px;
  white-space: nowrap;
}

.hot {
  background: #fdeee8;
  color: #b4380f;
}

.cool {
  background: #e9f1fd;
  color: #1d4f96;
}

.btn-detail {
  padding: 7px 14px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
  background: #ffffff;
  font-family: inherit;
  font-size: 12px;
  color: #0a0a0a;
  cursor: pointer;
}

.btn-detail:hover {
  border-color: #010120;
}
</style>
