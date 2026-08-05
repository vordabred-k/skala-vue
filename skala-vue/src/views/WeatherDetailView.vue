<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useConfigStore } from '../stores/configStore'
import { useWeatherStore } from '../stores/weatherStore'
import WeatherIcon from '../components/exercise/weather/WeatherIcon.vue'

// [과제 요구사항 4] Router 동적 경로 매칭(:cityId)에 해당되는 값을 props 로 수신 (router props: true)
const props = defineProps({
  cityId: { type: String, required: true },
})

const router = useRouter()

// [Pinia 과제 요구사항 3] 상세 날씨의 기온 표시에 단위 설정 적용
const configStore = useConfigStore()

// [요구사항 4] 실시간 데이터로 전환 - 자체 하드코딩 목업 대신 weatherStore(OpenWeatherMap 연동)를 사용.
// 홈 화면을 거치지 않고 이 페이지로 바로 들어온 경우를 대비해 필요하면 직접 로딩한다.
const weatherStore = useWeatherStore()

onMounted(() => {
  if (weatherStore.weatherList.length === 0) {
    weatherStore.loadAllCities()
  }
})

const city = computed(() => weatherStore.weatherList.find((item) => item.id === props.cityId) ?? null)

// [요구사항] 배경이 메인 대시보드와 동일한 (시간대 x 이 도시의 날씨) 그라데이션이 되도록,
// 홈 화면을 거치지 않고 URL로 바로 들어온 경우에도 이 도시를 store의 "선택된 지역"으로 반영한다.
watch(
  city,
  (value) => {
    if (value) weatherStore.selectCity(value)
  },
  { immediate: true },
)

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="detail-wrapper" :style="{ background: weatherStore.bgGradient }">
    <div class="detail-content">
      <el-skeleton v-if="weatherStore.citiesLoading" class="detail-skeleton" :rows="6" animated />

      <el-alert
        v-else-if="weatherStore.citiesError"
        type="error"
        show-icon
        :closable="false"
        :title="weatherStore.citiesError"
      />

      <template v-else-if="city">
        <header class="detail-hero">
          <p class="eyebrow">weather detail · {{ city.id }}</p>
          <h1 class="detail-title">
            <WeatherIcon :type="city.icon" :size="30" />
            {{ city.name }} 상세 기상관측 정보
          </h1>
          <p class="detail-desc">
            현재 날씨 상태: <strong>{{ city.status }}</strong>
          </p>
        </header>

        <section class="detail-grid">
          <div class="detail-tile">
            <p class="eyebrow">현재 기온</p>
            <p class="detail-num">
              {{ configStore.toDisplayTemp(city.temp) }}{{ configStore.unitSuffix }}
            </p>
          </div>
          <div class="detail-tile tint-mint">
            <p class="eyebrow">체감 온도</p>
            <p class="detail-num">
              {{ configStore.toDisplayTemp(city.feelsLike) }}{{ configStore.unitSuffix }}
            </p>
          </div>
          <div class="detail-tile tint-sky">
            <p class="eyebrow">습도</p>
            <p class="detail-num">{{ city.humidity }}%</p>
          </div>
          <div class="detail-tile">
            <p class="eyebrow">풍속</p>
            <p class="detail-num">{{ city.windSpeed }}<span>m/s</span></p>
          </div>
        </section>
      </template>

      <template v-else>
        <div class="empty-box">
          <p class="empty-title">'{{ cityId }}' 에 해당하는 도시 정보를 찾을 수 없습니다.</p>
          <p class="empty-desc">주소가 올바른지 확인하거나 메인 대시보드에서 다시 선택해 주세요.</p>
        </div>
      </template>

      <button class="btn-dark" @click="goHome">메인 대시보드로 돌아가기</button>
    </div>
  </div>
</template>

<style scoped>
/* [요구사항] 메인 대시보드(.dashboard-wrapper)와 동일한 배경/여백 처리 - main-content의
   좌우 padding(20px)을 음수 마진으로 상쇄해 배경을 뷰포트 폭 전체로 채운다 */
.detail-wrapper {
  margin-left: -20px;
  margin-right: -20px;
  padding: 48px max(24px, calc(50% - 460px)) 64px;
  color: #ffffff;
  font-family:
    'Pretendard',
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  text-align: left;
  transition: background 0.3s ease;
}

.detail-content {
  max-width: 720px;
  margin: 0 auto;
}

/* el-skeleton 기본 회색 뼈대는 어두운 글래스 배경 위에서 잘 안 보여 반투명 흰색으로 덮어쓴다 */
.detail-skeleton :deep(.el-skeleton__item) {
  background: rgba(255, 255, 255, 0.25);
}

.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

.detail-hero {
  padding-bottom: 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.detail-title {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 12px 0 0;
  font-size: 34px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.detail-desc {
  margin: 12px 0 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
}

.detail-desc strong {
  color: #ffffff;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 24px;
}

/* WeatherHomeView의 .stat-tile과 동일한 반투명 글래스 톤 */
.detail-tile {
  padding: 24px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.tint-mint {
  background: rgba(110, 231, 219, 0.18);
  border-color: rgba(110, 231, 219, 0.3);
}

.tint-sky {
  background: rgba(147, 197, 253, 0.18);
  border-color: rgba(147, 197, 253, 0.3);
}

.detail-num {
  margin: 6px 0 0;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #ffffff;
}

.detail-num span {
  font-size: 14px;
  font-weight: 400;
  color: rgba(255, 255, 255, 0.7);
  letter-spacing: 0;
}

.empty-box {
  margin-top: 24px;
  padding: 56px 24px;
  border: 1px dashed rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  text-align: center;
}

.empty-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.empty-desc {
  margin: 8px 0 0;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.7);
}

.btn-dark {
  margin-top: 32px;
  padding: 13px 24px;
  border: none;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 12px;
  letter-spacing: 0.06em;
  cursor: pointer;
  transition: background 0.15s ease;
}

.btn-dark:hover {
  background: rgba(255, 255, 255, 0.32);
}

@media (max-width: 720px) {
  .detail-wrapper {
    padding: 32px 16px 48px;
  }

  .detail-title {
    font-size: 26px;
  }

  .detail-grid {
    grid-template-columns: 1fr;
  }
}
</style>
