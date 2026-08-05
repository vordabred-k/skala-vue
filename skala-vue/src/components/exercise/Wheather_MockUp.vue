<script setup>
import { ref, computed } from 'vue'

// 히어로 영역에 표시할 단일 지역의 실시간 날씨 정보 (배경/그래프가 이 값을 기준으로 바뀜)
const weatherData = ref({
  location: '금토동',
  temp: 36,
  condition: '화창', // '화창' | '흐림' | '비' | '눈' - 배경/아이콘 전환 기준값
  tempMax: 36,
  tempMin: 28,
  feelsLike: 36,
  alert: {
    type: '폭염',
    message: '폭염 경보가 발효 중입니다',
  },
  hourly: [
    { time: '오후 3시', icon: 'sunny', temp: 36, rain: 0 },
    { time: '오후 4시', icon: 'sunny', temp: 36, rain: 0 },
    { time: '오후 5시', icon: 'cloudy', temp: 36, rain: 20 },
    { time: '오후 6시', icon: 'cloudy', temp: 35, rain: 20 },
    { time: '오후 7시', icon: 'cloudy', temp: 33, rain: 20 },
  ],
})

// condition 값에 따라 히어로 배경 그라데이션을 결정 (그라데이션 값 자체는 CSS 변수로 :root 에 정의)
const bgGradient = computed(() => {
  const map = {
    화창: 'var(--weather-sunny)',
    흐림: 'var(--weather-cloudy)',
    비: 'var(--weather-rainy)',
    눈: 'var(--weather-snowy)',
  }
  return map[weatherData.value.condition] || map['화창']
})

// condition 값에 따라 그래프 선 색상도 함께 바뀌도록 지정 (화창=주황, 흐림=회색, 비/눈=파랑 계열)
const lineColor = computed(() => {
  const map = {
    화창: '#FB8C00',
    흐림: '#78909C',
    비: '#2196F3',
    눈: '#4FC3F7',
  }
  return map[weatherData.value.condition] || map['화창']
})

// 시간대별 예보 아이콘 문자열 -> 이모지 매핑
const hourlyIconMap = {
  sunny: '☀️',
  cloudy: '☁️',
  rainy: '🌧️',
  snowy: '❄️',
}

// --- 시간대별 기온 그래프 (라이브러리 없이 순수 SVG로 그림) ---
const chartWidth = 300
const chartHeight = 120
const chartPaddingX = 12
const chartPaddingY = 14

// 기온 차이가 작아도 선이 납작해 보이지 않도록 위아래로 5도씩 여유(padding)를 둔다
const tempRange = computed(() => {
  const temps = weatherData.value.hourly.map((item) => item.temp)
  return {
    max: Math.max(...temps) + 5,
    min: Math.min(...temps) - 5,
  }
})

// hourly 배열을 SVG 좌표(x, y)로 변환 - 선/점/영역 그래프가 모두 이 좌표를 재사용한다
const hourlyPoints = computed(() => {
  const list = weatherData.value.hourly
  const { min, max } = tempRange.value
  const range = max - min || 1
  const usableWidth = chartWidth - chartPaddingX * 2
  const usableHeight = chartHeight - chartPaddingY * 2

  return list.map((item, index) => {
    const ratioX = list.length === 1 ? 0.5 : index / (list.length - 1)
    const ratioY = (item.temp - min) / range

    return {
      x: chartPaddingX + ratioX * usableWidth,
      y: chartPaddingY + (1 - ratioY) * usableHeight,
      temp: item.temp,
      time: item.time,
    }
  })
})

// <polyline> 에 바로 넣을 수 있는 "x1,y1 x2,y2 ..." 좌표 문자열
const linePoints = computed(() => hourlyPoints.value.map((p) => `${p.x},${p.y}`).join(' '))

// 선 아래를 채우는 영역 그래프용 좌표 (선 좌표 + 바닥 두 점을 이어서 닫힌 도형을 만든다)
const areaPoints = computed(() => {
  const points = hourlyPoints.value
  if (points.length === 0) return ''

  const first = points[0]
  const last = points[points.length - 1]
  const linePart = points.map((p) => `${p.x},${p.y}`).join(' ')

  return `${first.x},${chartHeight} ${linePart} ${last.x},${chartHeight}`
})

// 4일차 API 연동을 대비한 가상의 백엔드 데이터 배열 (v-for 및 :key 실습용)
const weatherList = ref([
  { id: 'city_01', name: '서울', temp: 28, status: '맑음' },
  { id: 'city_02', name: '수원', temp: 24, status: '비' },
  { id: 'city_03', name: '부산', temp: 26, status: '구름' },
  { id: 'city_04', name: '대구', temp: 31, status: '맑음' },
  { id: 'city_05', name: '강릉', temp: 21, status: '흐림' },
  { id: 'city_06', name: '제주', temp: 27, status: '비' },
])

// 검색어 및 알림창 제어용 데이터 (v-model 대용 한글 처리 및 이벤트 실습용)
const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')

// 어떤 카드를 눌렀는지 표시해주려고 만든 값
const selectedId = ref('')

// 정렬 상태 (none / high / low)
const sortType = ref('none')

// [추가기능 1] 검색어로 목록 걸러내기 + [추가기능 2] 기온 정렬
const viewList = computed(() => {
  let list = weatherList.value

  const q = searchQuery.value.trim()
  if (q !== '') {
    list = list.filter((item) => item.name.includes(q))
  }

  if (sortType.value === 'high') {
    list = [...list].sort((a, b) => b.temp - a.temp)
  } else if (sortType.value === 'low') {
    list = [...list].sort((a, b) => a.temp - b.temp)
  }

  return list
})

// 화면 위쪽 요약 숫자들
const avgTemp = computed(() => {
  if (viewList.value.length === 0) return 0
  let sum = 0
  for (const item of viewList.value) {
    sum = sum + item.temp
  }
  return Math.round((sum / viewList.value.length) * 10) / 10
})

const maxTemp = computed(() => {
  if (viewList.value.length === 0) return 0
  return Math.max(...viewList.value.map((item) => item.temp))
})

// 카드 클릭 시 상태바 문구 변경
const selectCity = (item) => {
  selectedId.value = item.id
  selectedCityInfo.value = `${item.name}이 선택되었습니다.`
}

// 알림 대행 함수 (window 객체 격리 우회)
const showDetail = (cityName, status) => {
  window.alert(`${cityName}의 현재 날씨는 [${status}] 상태입니다.`)
}

const resetSearch = () => {
  searchQuery.value = ''
}
</script>

<template>
  <div class="dashboard-wrapper">
    <!-- 히어로: 오늘의 날씨 (condition 값에 따라 배경/그래프 색이 함께 바뀜) -->
    <header class="hero" :style="{ background: bgGradient }">
      <div class="hero-top">
        <p class="eyebrow hero-eyebrow">오늘의 날씨</p>
        <p class="hero-location">📍 {{ weatherData.location }}</p>
      </div>

      <div v-if="weatherData.alert" class="alert-banner">
        <span class="alert-type">{{ weatherData.alert.type }}</span>
        <span class="alert-message">{{ weatherData.alert.message }}</span>
      </div>

      <div class="hero-main">
        <p class="hero-temp">{{ weatherData.temp }}<span>°</span></p>
        <div class="hero-sub">
          <p class="hero-condition">{{ weatherData.condition }}</p>
          <p class="hero-minmax">최고 {{ weatherData.tempMax }}° · 최저 {{ weatherData.tempMin }}°</p>
          <p class="hero-feels">체감 {{ weatherData.feelsLike }}°</p>
        </div>
      </div>

      <!-- 시간대별 기온 변화 그래프 (영역 채우기 + 선 + 점, 순수 SVG) -->
      <div class="hourly-chart">
        <svg :viewBox="`0 0 ${chartWidth} ${chartHeight}`" preserveAspectRatio="none">
          <defs>
            <linearGradient id="hourlyAreaFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" :stop-color="lineColor" stop-opacity="0.3" />
              <stop offset="100%" :stop-color="lineColor" stop-opacity="0" />
            </linearGradient>
          </defs>
          <polygon :points="areaPoints" fill="url(#hourlyAreaFill)" />
          <polyline
            :points="linePoints"
            fill="none"
            :stroke="lineColor"
            stroke-width="3"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle
            v-for="(point, index) in hourlyPoints"
            :key="index"
            :cx="point.x"
            :cy="point.y"
            r="4"
            :fill="lineColor"
          />
        </svg>
      </div>

      <!-- 시간대별 예보 카드 리스트 -->
      <div class="hourly-list">
        <div class="hourly-item" v-for="(hour, index) in weatherData.hourly" :key="index">
          <p class="hourly-time">{{ hour.time }}</p>
          <p class="hourly-icon">{{ hourlyIconMap[hour.icon] ?? '☀️' }}</p>
          <p class="hourly-temp">{{ hour.temp }}°</p>
          <p class="hourly-rain" v-if="hour.rain > 0">💧{{ hour.rain }}%</p>
        </div>
      </div>
    </header>

    <!-- 검색 영역 (한글 입력 처리를 위해 v-model 대신 :value + @input 사용) -->
    <section class="search-band">
      <div class="search-inner">
        <label class="eyebrow" for="city-search">도시 검색</label>
        <div class="search-row">
          <input
            id="city-search"
            type="text"
            :value="searchQuery"
            @input="(e) => (searchQuery = e.target.value)"
            placeholder="검색할 도시 이름 입력 (예: 서울)"
          />
          <button class="btn-dark" @click="resetSearch">초기화</button>
        </div>
        <p class="search-hint">
          검색 중인 도시:
          <strong>{{ searchQuery === '' ? '전체' : searchQuery }}</strong>
        </p>
      </div>
    </section>

    <!-- 요약 타일 -->
    <section class="stats">
      <div class="stat-tile">
        <p class="stat-num">{{ viewList.length }}</p>
        <p class="eyebrow">표시 중인 도시</p>
      </div>
      <div class="stat-tile tint-mint">
        <p class="stat-num">{{ avgTemp }}°</p>
        <p class="eyebrow">평균 기온</p>
      </div>
      <div class="stat-tile tint-sky">
        <p class="stat-num">{{ maxTemp }}°</p>
        <p class="eyebrow">최고 기온</p>
      </div>
    </section>

    <!-- 목록 영역 -->
    <section class="list-box">
      <div class="list-head">
        <h2 class="list-title">지역별 날씨 현황</h2>
        <div class="sort-group">
          <button :class="{ on: sortType === 'none' }" @click="sortType = 'none'">기본</button>
          <button :class="{ on: sortType === 'high' }" @click="sortType = 'high'">높은 기온순</button>
          <button :class="{ on: sortType === 'low' }" @click="sortType = 'low'">낮은 기온순</button>
        </div>
      </div>

      <div class="card-grid" v-if="viewList.length > 0">
        <article
          v-for="item in viewList"
          :key="item.id"
          class="weather-card"
          :class="{ 'is-selected': selectedId === item.id }"
          @click="selectCity(item)"
        >
          <div class="card-top">
            <div>
              <h3 class="card-name">{{ item.name }}</h3>
              <p class="card-status">{{ item.status }}</p>
            </div>
            <p class="card-temp">{{ item.temp }}<span>°C</span></p>
          </div>

          <div class="card-bottom">
            <span v-if="item.temp >= 25" class="badge hot">🔥 더움 (25도 이상)</span>
            <span v-else class="badge cool">❄️ 선선함 (25도 미만)</span>
            <button class="btn-detail" @click.stop="showDetail(item.name, item.status)">
              상세보기
            </button>
          </div>
        </article>
      </div>

      <div v-else class="empty-box">
        <p class="empty-title">'{{ searchQuery }}' 와 일치하는 도시가 없습니다.</p>
        <p class="empty-desc">도시 이름의 일부만 입력해도 검색됩니다. 예: 서, 부산</p>
      </div>
    </section>

    <!-- 상태바 -->
    <footer class="status-bar">
      <span class="eyebrow">status</span>
      <span class="status-text">{{ selectedCityInfo }}</span>
    </footer>
  </div>
</template>

<style scoped>
/* 날씨별 배경 그라데이션 (condition 값과 매칭되는 CSS 변수) */
:root {
  --weather-sunny: linear-gradient(180deg, #4fc3f7, #2196f3);
  --weather-cloudy: linear-gradient(180deg, #90a4ae, #607d8b);
  --weather-rainy: linear-gradient(180deg, #37474f, #263238);
  --weather-snowy: linear-gradient(180deg, #81d4fa, #4fc3f7);
}

.dashboard-wrapper {
  max-width: 1080px;
  margin: 0 auto;
  padding: 48px 24px 64px;
  background: #ffffff;
  color: #0a0a0a;
  font-family: 'Pretendard', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  text-align: left;
}

/* 공통 라벨 (모노 대문자) */
.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #999999;
}

/* 히어로: 오늘의 날씨 (condition 에 따라 배경이 바뀐다) */
.hero {
  padding: 32px 28px;
  border-radius: 16px;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  transition: background 0.3s ease;
}

.hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.hero-eyebrow {
  color: rgba(255, 255, 255, 0.8);
}

.hero-location {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.alert-banner {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 16px;
  padding: 10px 16px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.alert-type {
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.25);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
}

.alert-message {
  font-size: 13px;
}

.hero-main {
  display: flex;
  align-items: flex-end;
  gap: 20px;
  margin-top: 28px;
}

.hero-temp {
  margin: 0;
  font-size: 88px;
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
}

.hero-temp span {
  font-size: 40px;
  font-weight: 600;
  vertical-align: super;
}

.hero-sub {
  padding-bottom: 10px;
}

.hero-condition {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.hero-minmax,
.hero-feels {
  margin: 6px 0 0;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.85);
}

.hourly-chart {
  margin-top: 28px;
}

.hourly-chart svg {
  width: 100%;
  height: 120px;
  display: block;
}

.hourly-list {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
}

.hourly-item {
  flex: 1;
  min-width: 76px;
  padding: 14px 8px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  text-align: center;
}

.hourly-time {
  margin: 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.85);
}

.hourly-icon {
  margin: 8px 0;
  font-size: 22px;
}

.hourly-temp {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
}

.hourly-rain {
  margin: 4px 0 0;
  font-size: 11px;
  color: #bbdefb;
}

/* 검색 영역 */
.search-band {
  margin-top: 40px;
  padding: 28px;
  background: #eef3fb;
  border-radius: 4px;
}

.search-inner {
  max-width: 560px;
}

.search-row {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.search-row input {
  flex: 1;
  min-width: 0;
  padding: 13px 14px;
  border: 1px solid #ffffff;
  border-radius: 4px;
  background: #ffffff;
  font-family: inherit;
  font-size: 15px;
  color: #0a0a0a;
  outline: none;
}

.search-row input::placeholder {
  color: #b0b0b0;
}

.search-row input:focus {
  border-color: #010120;
}

.btn-dark {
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

.search-hint {
  margin: 12px 0 0;
  font-size: 13px;
  color: #666666;
}

.search-hint strong {
  color: #0a0a0a;
}

/* 요약 타일 */
.stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 12px;
  margin-top: 12px;
}

.stat-tile {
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

.stat-num {
  margin: 0 0 6px;
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

/* 목록 헤더 */
.list-box {
  margin-top: 56px;
}

.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebebeb;
}

.list-title {
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.sort-group {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: #f2f2f2;
  border-radius: 4px;
}

.sort-group button {
  padding: 7px 14px;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-family: inherit;
  font-size: 13px;
  color: #777777;
  cursor: pointer;
}

.sort-group button.on {
  background: #ffffff;
  color: #0a0a0a;
  box-shadow: 0 1px 2px rgba(1, 1, 32, 0.08);
}

/* 카드 목록 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-top: 20px;
}

.weather-card {
  padding: 22px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
  background: #ffffff;
  cursor: pointer;
  transition: border-color 0.15s ease, background 0.15s ease;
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

/* 검색 결과 없을 때 */
.empty-box {
  margin-top: 20px;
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

/* 상태바 */
.status-bar {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 40px;
  padding: 18px 22px;
  border-radius: 4px;
  background: #010120;
  color: #ffffff;
}

.status-bar .eyebrow {
  color: #8a8aa5;
}

.status-text {
  font-size: 14px;
}

/* 반응형 */
@media (max-width: 720px) {
  .dashboard-wrapper {
    padding: 32px 16px 48px;
  }

  .hero {
    padding: 24px 20px;
  }

  .hero-temp {
    font-size: 60px;
  }

  .hero-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .stats {
    grid-template-columns: 1fr;
  }

  .card-grid {
    grid-template-columns: 1fr;
  }

  .search-row {
    flex-direction: column;
  }
}
</style>