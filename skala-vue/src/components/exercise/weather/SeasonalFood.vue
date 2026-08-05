<script setup>
import { computed } from 'vue'
import BaseDashboardCard from './BaseDashboardCard.vue'
import { SEASONAL_FOOD_BY_MONTH } from '../../../data/seasonalFood'

// [요구사항 3] 오늘 날짜의 월(月)에 해당하는 제철음식 목록
const currentMonth = new Date().getMonth() + 1
const monthData = computed(() => SEASONAL_FOOD_BY_MONTH[currentMonth])
</script>

<template>
  <BaseDashboardCard title="제철음식 추천">
    <template #actions>
      <span class="season-badge">{{ currentMonth }}월 · {{ monthData.season }}</span>
    </template>

    <div class="food-item" v-for="food in monthData.items" :key="food.name">
      <p class="food-name">{{ food.name }}</p>
      <p class="food-desc">{{ food.desc }}</p>
    </div>
  </BaseDashboardCard>
</template>

<style scoped>
.season-badge {
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.25);
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.85);
}

.food-item {
  padding: 12px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.food-item:first-child {
  padding-top: 0;
}

.food-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.food-name {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.food-desc {
  margin: 4px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.7);
}
</style>
