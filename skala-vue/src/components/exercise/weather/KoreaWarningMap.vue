<script setup>
import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, ArrowRight, Refresh } from '@element-plus/icons-vue'
import { useConfigStore } from '../../../stores/configStore'
import { useWeatherStore } from '../../../stores/weatherStore'
import { KOREA_MAP_VIEWBOX, KOREA_PROVINCES } from '../../../data/koreaProvinces'
import { MAIN_CITY_IDS } from '../../../data/provinceCities'
import { WARNING_TYPES } from '../../../data/warningTypes'
import BaseDashboardCard from './BaseDashboardCard.vue'
import WeatherIcon from './WeatherIcon.vue'

const CONDITION_ICON = { 화창: 'sunny', 흐림: 'cloudy', 비: 'rainy', 눈: 'snowy' }

const router = useRouter()
const configStore = useConfigStore()
const weatherStore = useWeatherStore()

// [요구사항 1] 화살표로 폭염/호우/태풍 등 특보 종류를 순환
const typeIndex = ref(0)
const currentType = computed(() => WARNING_TYPES[typeIndex.value])

function prevType() {
  typeIndex.value = (typeIndex.value - 1 + WARNING_TYPES.length) % WARNING_TYPES.length
}

function nextType() {
  typeIndex.value = (typeIndex.value + 1) % WARNING_TYPES.length
}

// 지금 보고 있는 타입만 불러온다 (캐시에 있으면 store가 알아서 재요청을 건너뜀)
watch(typeIndex, () => weatherStore.loadWarnings(currentType.value.code), { immediate: true })

const isLoading = computed(() => weatherStore.warningsLoadingType === currentType.value.code)
const activeWarnings = computed(() => weatherStore.warningsByType[currentType.value.code] ?? {})

function levelOf(code) {
  return activeWarnings.value[code]?.level ?? null
}

function levelClass(code) {
  const level = levelOf(code)
  return level ? `level-${level}` : 'level-none'
}

function tooltipFor(province) {
  const level = levelOf(province.code)
  if (level === 'warning') return `${province.name} · ${currentType.value.label}경보`
  if (level === 'watch') return `${province.name} · ${currentType.value.label}주의보`
  return `${province.name} · 특보 없음`
}

const drawerVisible = ref(false)
const selectedCode = ref(null)

// province code -> 실제 대표도시 날씨(16개 전부, weatherStore.loadAllCities로 채워짐)
const cityByProvince = computed(() => {
  const map = {}
  for (const city of weatherStore.weatherList) {
    map[city.provinceCode] = city
  }
  return map
})

function handleProvinceClick(province) {
  selectedCode.value = province.code
  drawerVisible.value = true
}

const selectedProvince = computed(() => KOREA_PROVINCES.find((p) => p.code === selectedCode.value) ?? null)
const selectedWarning = computed(() => (selectedCode.value ? activeWarnings.value[selectedCode.value] : null))
const selectedCity = computed(() => (selectedCode.value ? cityByProvince.value[selectedCode.value] : null))
const isMainCity = computed(() => selectedCity.value && MAIN_CITY_IDS.includes(selectedCity.value.id))

function goDetail(city) {
  drawerVisible.value = false
  router.push('/weather/' + city.id)
}
</script>

<template>
  <BaseDashboardCard title="지역별 특보 지도">
    <template #actions>
      <div class="map-legend">
        <el-tag class="legend-tag level-none" size="small">정보없음</el-tag>
        <el-tag class="legend-tag level-watch" size="small">주의보</el-tag>
        <el-tag class="legend-tag level-warning" size="small">경보</el-tag>
        <el-button
          class="refresh-btn"
          :icon="Refresh"
          circle
          size="small"
          :loading="isLoading"
          @click="weatherStore.loadWarnings(currentType.code, { force: true })"
        />
      </div>
    </template>

    <div class="type-nav">
      <el-button class="nav-arrow" :icon="ArrowLeft" circle size="small" @click="prevType" />
      <div class="type-label">
        <WeatherIcon :type="currentType.icon" :size="18" />
        <span>{{ currentType.label }} 특보</span>
      </div>
      <el-button class="nav-arrow" :icon="ArrowRight" circle size="small" @click="nextType" />
    </div>

    <el-skeleton v-if="isLoading" class="map-skeleton" :rows="5" animated />
    <el-alert
      v-else-if="weatherStore.warningsError"
      class="map-alert"
      type="error"
      show-icon
      :closable="false"
      :title="weatherStore.warningsError"
    />

    <div class="map-wrap">
      <svg :viewBox="KOREA_MAP_VIEWBOX" class="korea-svg" preserveAspectRatio="xMidYMid meet">
        <el-tooltip
          v-for="province in KOREA_PROVINCES"
          :key="province.code"
          :content="tooltipFor(province)"
          placement="top"
          :show-after="80"
        >
          <path
            :d="province.path"
            class="province-path"
            :class="levelClass(province.code)"
            @click="handleProvinceClick(province)"
          />
        </el-tooltip>
      </svg>
    </div>

    <el-drawer
      v-model="drawerVisible"
      :title="selectedProvince?.name"
      size="360px"
      class="province-drawer"
      :lock-scroll="false"
      :modal-penetrable="true"
    >
      <template v-if="selectedProvince">
        <div v-if="selectedWarning" class="drawer-warning" :class="selectedWarning.level">
          <WeatherIcon :type="currentType.icon" :size="18" />
          <div>
            <p class="drawer-warning-badge">실시간 기상청 특보 · {{ currentType.label }}</p>
            <p class="drawer-warning-msg">{{ selectedWarning.message }}</p>
          </div>
        </div>
        <p v-else class="drawer-no-warning">
          현재 발효 중인 {{ currentType.label }} 특보가 없습니다.
        </p>

        <template v-if="selectedCity">
          <div class="drawer-city">
            <WeatherIcon :type="CONDITION_ICON[selectedCity.condition] ?? 'sunny'" :size="32" />
            <div>
              <p class="drawer-temp">
                {{ configStore.toDisplayTemp(selectedCity.temp) }}{{ configStore.unitSuffix }}
              </p>
              <p class="drawer-status">{{ selectedCity.status }}</p>
            </div>
          </div>
          <div class="drawer-minmax">
            <span>최고 {{ configStore.toDisplayTemp(selectedCity.tempMax) }}{{ configStore.unitSuffix }}</span>
            <span>최저 {{ configStore.toDisplayTemp(selectedCity.tempMin) }}{{ configStore.unitSuffix }}</span>
            <span>체감 {{ configStore.toDisplayTemp(selectedCity.feelsLike) }}{{ configStore.unitSuffix }}</span>
          </div>

          <template v-if="isMainCity">
            <p class="drawer-hint">아래 버튼으로 상세 페이지에서 더 볼 수 있어요.</p>
            <el-button class="drawer-detail-btn" @click="goDetail(selectedCity)">상세보기</el-button>
          </template>
          <p v-else class="drawer-hint">
            {{ selectedCity.name }} 관측지점 기준 날씨입니다 (이 시/도의 대표 지점).
          </p>
        </template>
        <p v-else class="drawer-hint">날씨 정보를 불러오는 중입니다...</p>
      </template>
    </el-drawer>
  </BaseDashboardCard>
</template>

<style scoped>
.map-legend {
  display: flex;
  align-items: center;
  gap: 6px;
}

.legend-tag {
  border: 1px solid transparent;
}

.legend-tag.level-none {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.25);
  color: rgba(255, 255, 255, 0.75);
}

.legend-tag.level-watch {
  background: rgba(251, 146, 60, 0.25);
  border-color: rgba(251, 146, 60, 0.55);
  color: #ffd8a8;
}

.legend-tag.level-warning {
  background: rgba(220, 38, 38, 0.3);
  border-color: rgba(220, 38, 38, 0.6);
  color: #ffb3b3;
}

.type-nav {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  margin-bottom: 16px;
}

.nav-arrow {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.nav-arrow:hover {
  background: rgba(255, 255, 255, 0.26);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
}

.type-label {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 110px;
  justify-content: center;
  font-size: 15px;
  font-weight: 600;
}

.map-skeleton,
.map-alert {
  margin-bottom: 12px;
}

.map-skeleton :deep(.el-skeleton__item) {
  background: rgba(255, 255, 255, 0.18);
}

.map-wrap {
  display: flex;
  justify-content: center;
}

.korea-svg {
  width: 100%;
  max-width: 420px;
  height: auto;
}

.province-path {
  stroke: rgba(255, 255, 255, 0.4);
  stroke-width: 1;
  cursor: pointer;
  transition: fill 0.15s ease;
}

.province-path.level-none {
  fill: rgba(255, 255, 255, 0.14);
}

.province-path.level-watch {
  fill: rgba(251, 146, 60, 0.65);
}

.province-path.level-warning {
  fill: rgba(220, 38, 38, 0.75);
}

.province-path:hover {
  fill: rgba(255, 255, 255, 0.4);
}

.province-path.level-watch:hover {
  fill: rgba(251, 146, 60, 0.85);
}

.province-path.level-warning:hover {
  fill: rgba(220, 38, 38, 0.9);
}

.refresh-btn {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.refresh-btn:hover {
  background: rgba(255, 255, 255, 0.26);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
}

.drawer-warning {
  display: flex;
  gap: 10px;
  padding: 14px 16px;
  border-radius: 10px;
  background: rgba(220, 38, 38, 0.18);
  border: 1px solid rgba(220, 38, 38, 0.4);
}

.drawer-warning.watch {
  background: rgba(251, 146, 60, 0.18);
  border-color: rgba(251, 146, 60, 0.45);
}

.drawer-warning-badge {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.7);
}

.drawer-warning-msg {
  margin: 4px 0 0;
  font-size: 14px;
  font-weight: 600;
}

.drawer-no-warning {
  padding: 14px 16px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.15);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
}

.drawer-city {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 18px;
}

.drawer-temp {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
}

.drawer-status {
  margin: 2px 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

.drawer-minmax {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 14px;
  padding-top: 14px;
  border-top: 1px solid rgba(255, 255, 255, 0.15);
  font-size: 13px;
  color: rgba(255, 255, 255, 0.8);
}

.drawer-hint {
  margin: 16px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.65);
}

.drawer-detail-btn {
  margin-top: 14px;
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.drawer-detail-btn:hover {
  background: rgba(255, 255, 255, 0.28);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
}
</style>

<!--
  el-drawer는 document.body 로 teleport 되어, scoped ":deep()"가 닿지 않는다.
  el-drawer에 넘긴 class="province-drawer"가 실제 .el-drawer 루트에 그대로 병합되므로
  그 클래스를 앵커로 삼아 스코프 없는 전역 스타일로 반투명 글래스 톤을 입힌다.
-->
<style>
.province-drawer.el-drawer {
  background: linear-gradient(160deg, rgba(13, 27, 42, 0.96), rgba(27, 38, 59, 0.98));
  backdrop-filter: blur(16px);
  color: #ffffff;
}

.province-drawer .el-drawer__header {
  margin-bottom: 12px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  color: #ffffff;
}

.province-drawer .el-drawer__close-btn {
  color: rgba(255, 255, 255, 0.75);
}

.province-drawer .el-drawer__close-btn:hover {
  color: #ffffff;
}

.province-drawer .el-drawer__body {
  overflow-y: auto;
  color: #ffffff;
}
</style>
