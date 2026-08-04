<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useConfigStore } from '../stores/configStore'

// [과제 요구사항 4] Router 동적 경로 매칭(:cityId)에 해당되는 값을 props 로 수신 (router props: true)
const props = defineProps({
  cityId: { type: String, required: true },
})

const router = useRouter()

// [Pinia 과제 요구사항 3] 상세 날씨의 기온 표시에 단위 설정 적용
const configStore = useConfigStore()

// [과제 요구사항 4] 도시 코드에 해당하는 Mock Data (지역별 상세 기상관측 정보, 임시 데이터)
const cityDetailList = [
  { id: 'city_01', name: '서울', temp: 28, status: '맑음', humidity: 55, windSpeed: 2.1, feelsLike: 29 },
  { id: 'city_02', name: '대전', temp: 24, status: '비', humidity: 82, windSpeed: 3.4, feelsLike: 23 },
  { id: 'city_03', name: '부산', temp: 26, status: '구름', humidity: 68, windSpeed: 4.2, feelsLike: 27 },
  { id: 'city_04', name: '인천', temp: 31, status: '맑음', humidity: 48, windSpeed: 1.8, feelsLike: 33 },
  { id: 'city_05', name: '강릉', temp: 21, status: '흐림', humidity: 71, windSpeed: 5.0, feelsLike: 20 },
  { id: 'city_06', name: '제주', temp: 27, status: '비', humidity: 85, windSpeed: 6.3, feelsLike: 28 },
]

const city = ref(null)

// [과제 요구사항 4] Mount 시점에 cityId 를 기반으로 Mock Data 에서 도시 객체 선택
onMounted(() => {
  city.value = cityDetailList.find((item) => item.id === props.cityId) ?? null
})

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="detail-wrapper">
    <template v-if="city">
      <header class="detail-hero">
        <p class="eyebrow">weather detail · {{ city.id }}</p>
        <h1 class="detail-title">{{ city.name }} 상세 기상관측 정보</h1>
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
</template>

<style scoped>
.detail-wrapper {
  max-width: 720px;
  margin: 0 auto;
  padding: 48px 24px 64px;
  background: #ffffff;
  color: #0a0a0a;
  font-family:
    'Pretendard',
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
  text-align: left;
}

.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #999999;
}

.detail-hero {
  padding-bottom: 28px;
  border-bottom: 1px solid #ebebeb;
}

.detail-title {
  margin: 12px 0 0;
  font-size: 34px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.detail-desc {
  margin: 12px 0 0;
  font-size: 14px;
  color: #666666;
}

.detail-desc strong {
  color: #0a0a0a;
}

.detail-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 24px;
}

.detail-tile {
  padding: 24px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
}

.tint-mint {
  background: #e6f8f9;
  border-color: #e6f8f9;
}

.tint-sky {
  background: #eef3fb;
  border-color: #eef3fb;
}

.detail-num {
  margin: 6px 0 0;
  font-size: 28px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.detail-num span {
  font-size: 14px;
  font-weight: 400;
  color: #999999;
  letter-spacing: 0;
}

.empty-box {
  margin-top: 24px;
  padding: 56px 24px;
  border: 1px dashed #dcdcdc;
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
  color: #999999;
}

.btn-dark {
  margin-top: 32px;
  padding: 13px 24px;
  border: none;
  border-radius: 4px;
  background: #010120;
  color: #ffffff;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 12px;
  letter-spacing: 0.06em;
  cursor: pointer;
}

.btn-dark:hover {
  background: #2b2b45;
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
