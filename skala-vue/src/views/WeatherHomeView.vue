<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { Location } from '@element-plus/icons-vue'
import { useConfigStore } from '../stores/configStore'
import { useWeatherStore } from '../stores/weatherStore'
import { MAIN_CITY_IDS } from '../data/provinceCities'
import { fetchTopArticles } from '../services/newsService'
import BaseDashboardCard from '../components/exercise/weather/BaseDashboardCard.vue'
import SearchBar from '../components/exercise/weather/SearchBar.vue'
import WeatherCard from '../components/exercise/weather/WeatherCard.vue'
import WeatherIcon from '../components/exercise/weather/WeatherIcon.vue'
import WeeklyForecast from '../components/exercise/weather/WeeklyForecast.vue'
import KoreaWarningMap from '../components/exercise/weather/KoreaWarningMap.vue'
import DailyFortune from '../components/exercise/weather/DailyFortune.vue'
import SeasonalFood from '../components/exercise/weather/SeasonalFood.vue'

const router = useRouter()

// [Pinia 과제 요구사항 3] 메인 대시보드 요약 기온에 단위 설정 적용
const configStore = useConfigStore()

// [요구사항] 히어로/배경/지역목록/주간예보/특보지도 상태는 weatherStore(Pinia)가 갖고 있고,
// App.vue의 nav bar 배경과 KoreaWarningMap도 같은 store를 읽는다.
const weatherStore = useWeatherStore()

// [요구사항 4] 실시간 데이터로 전환 - 홈 화면에 들어오면 16개 시도 대표도시의 날씨를 받아온다.
onMounted(() => {
  weatherStore.loadAllCities()
})

// 알림 배너 아래에 오늘 날씨를 한 줄로 요약해서 보여주는 문구
const summaryText = computed(() => {
  const maxTemp = configStore.toDisplayTemp(weatherStore.weatherData.tempMax)
  return `${weatherStore.weatherData.condition} 날씨가 예상됩니다. 최고 기온은 ${maxTemp}${configStore.unitSuffix} 입니다.`
})

// [요구사항] 사이드에 오늘의 날씨 이슈를 브리핑하는 영역용 목데이터
const weatherIssues = ref([
  {
    icon: 'typhoon',
    title: '태풍 북상 중',
    message: '제9호 태풍이 남해안으로 서서히 다가오고 있어 강풍과 폭우에 대비가 필요합니다.',
  },
  {
    icon: 'monsoon',
    title: '장마 시작',
    message: '이번 주부터 본격적인 장마가 시작되어 당분간 흐리고 비 오는 날이 이어지겠습니다.',
  },
  {
    icon: 'heatwave',
    title: '폭염 지속',
    message: '낮 최고기온이 35도를 웃돌며 폭염이 이어지고 있으니 야외활동에 유의하세요.',
  },
])

// [요구사항] 이슈마다 관련 기사 2건(헤드라인/언론사/작성일자)을 인라인으로 보여준다.
// 이슈 index -> 기사 배열. 아직 안 불러왔으면 키 자체가 없어서(undefined) 스켈레톤을 보여줄 수 있다.
const issueArticles = ref({})

onMounted(() => {
  weatherIssues.value.forEach((issue, index) => {
    fetchTopArticles(issue.title, 2)
      .then((articles) => {
        issueArticles.value = { ...issueArticles.value, [index]: articles }
      })
      .catch(() => {
        issueArticles.value = { ...issueArticles.value, [index]: [] }
      })
  })
})

function formatPubDate(date) {
  if (!date) return ''
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}.${m}.${d}`
}

// --- 시간대별 기온 그래프 (matplotlib의 dark_background 스타일 참고: 그래프 전용
// 어두운 축 영역 + 점선 그리드 + 눈금 라벨을 두어, 히어로 배경색이 무엇이든 선이 항상
// 자체 배경(축 영역) 위에서만 대비되면 되도록 만든다. 라이브러리 없이 순수 SVG로 그림 ---
//
// viewBox의 폭(300)과 실제 렌더링 폭(화면에 따라 수백~수천 px)이 크게 달라 preserveAspectRatio="none"이
// 가로/세로를 다른 배율로 늘리면, 그 안의 폰트(y축 눈금 라벨)·원(데이터 포인트)·점선(그리드)이
// 가로로만 눌리거나 늘어나 보이는 문제가 있었다. ResizeObserver로 컨테이너의 실제 픽셀 폭을 재서
// viewBox 폭 자체를 거기에 맞추면 가로/세로 배율이 항상 1:1이 되어 이 왜곡이 근본적으로 사라진다.
const chartContainerRef = ref(null)
const chartWidth = ref(300)
const chartHeight = 120
const chartPaddingLeft = 34 // y축 눈금 라벨이 들어갈 여백
const chartPaddingRight = 12
const chartPaddingY = 14

function syncChartWidth() {
  const width = chartContainerRef.value?.clientWidth
  if (width) chartWidth.value = width
}

let chartResizeObserver

onMounted(() => {
  syncChartWidth()
  chartResizeObserver = new ResizeObserver(syncChartWidth)
  if (chartContainerRef.value) chartResizeObserver.observe(chartContainerRef.value)
})

onBeforeUnmount(() => {
  chartResizeObserver?.disconnect()
})

// 그래프에는 현재 선택된 단위(섭씨/화씨)로 변환된 기온을 사용해 다른 영역과 표시를 맞춘다
const hourlyDisplayTemps = computed(() =>
  weatherStore.weatherData.hourly.map((item) => configStore.toDisplayTemp(item.temp)),
)

// 기온 차이가 작아도 선이 납작해 보이지 않도록 위아래로 5도씩 여유(padding)를 둔다
const tempRange = computed(() => {
  return {
    max: Math.max(...hourlyDisplayTemps.value) + 5,
    min: Math.min(...hourlyDisplayTemps.value) - 5,
  }
})

// hourly 배열을 SVG 좌표(x, y)로 변환 - 선/점/영역 그래프가 모두 이 좌표를 재사용한다
const hourlyPoints = computed(() => {
  const list = weatherStore.weatherData.hourly
  const temps = hourlyDisplayTemps.value
  const { min, max } = tempRange.value
  const range = max - min || 1
  const usableWidth = chartWidth.value - chartPaddingLeft - chartPaddingRight
  const usableHeight = chartHeight - chartPaddingY * 2

  return list.map((item, index) => {
    const ratioX = list.length === 1 ? 0.5 : index / (list.length - 1)
    const ratioY = (temps[index] - min) / range

    return {
      x: chartPaddingLeft + ratioX * usableWidth,
      y: chartPaddingY + (1 - ratioY) * usableHeight,
      temp: temps[index],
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

// matplotlib 스타일의 점선 가로 그리드 + y축 눈금(최고/평균/최저 기온) 라벨
const gridLines = computed(() => {
  const temps = hourlyDisplayTemps.value
  if (temps.length === 0) return []

  const { min: paddedMin, max: paddedMax } = tempRange.value
  const range = paddedMax - paddedMin || 1
  const usableHeight = chartHeight - chartPaddingY * 2
  const dataMax = Math.max(...temps)
  const dataMin = Math.min(...temps)
  const dataMid = Math.round((dataMax + dataMin) / 2)

  return [dataMax, dataMid, dataMin].map((temp) => {
    const ratioY = (temp - paddedMin) / range
    return {
      y: chartPaddingY + (1 - ratioY) * usableHeight,
      label: `${temp}°`,
    }
  })
})

const searchQuery = ref('')
const selectedCityInfo = ref('카드를 클릭하거나 검색해 보세요.')
const selectedId = ref('')
const sortType = ref('none')

// weatherStore.weatherList 는 지도용까지 포함한 16개 시도 전체라, 카드 그리드는
// 원래 라우트가 있는 6개 도시(MAIN_CITY_IDS)만 대상으로 한다.
const mainCities = computed(() => weatherStore.weatherList.filter((c) => MAIN_CITY_IDS.includes(c.id)))

// 검색어가 도시 이름에 포함된 항목만 필터링한 computed 배열
const filteredWeatherList = computed(() => {
  const q = searchQuery.value.trim()
  if (q === '') return mainCities.value
  return mainCities.value.filter((item) => item.name.includes(q))
})

// 기온 정렬은 검색 결과(filteredWeatherList) 위에서 동작
const viewList = computed(() => {
  let list = filteredWeatherList.value

  if (sortType.value === 'high') {
    list = [...list].sort((a, b) => b.temp - a.temp)
  } else if (sortType.value === 'low') {
    list = [...list].sort((a, b) => a.temp - b.temp)
  }

  return list
})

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

// selectedCityInfo 감시 (watch): 상태바 문구가 바뀔 때마다 로그 작성
watch(selectedCityInfo, (newValue, oldValue) => {
  console.log(`[watch] selectedCityInfo 변경: "${oldValue}" -> "${newValue}"`)
})

// searchQuery 감시 (watchEffect): 타이핑할 때마다 변하는 검색어를 추적
watchEffect(() => {
  console.log(`[watchEffect] searchQuery: "${searchQuery.value}"`)
})

// SearchBar 가 emit 하는 update-query 를 직접 수신
const handleUpdateQuery = (value) => {
  searchQuery.value = value
}

// WeatherCard 가 emit 하는 select-card 를 직접 수신
const selectCity = (city) => {
  selectedId.value = city.id
  selectedCityInfo.value = `${city.name}이 선택되었습니다.`

  // [요구사항] 지역을 클릭하면 위 히어로 + 주간예보 영역이 그 지역의 날씨로 바뀐다
  weatherStore.selectCity(city)
}

// [과제 요구사항 3] window.alert() 대신 Programmatic Navigation 으로 상세 페이지 이동
const showDetail = (city) => {
  router.push('/weather/' + city.id)
}
</script>

<template>
  <div class="dashboard-wrapper" :style="{ background: weatherStore.bgGradient }">
    <!-- 히어로: 오늘의 날씨 (condition + 시간대에 따라 배경/그래프 색이 함께 바뀜) -->
    <header class="hero" :style="{ background: weatherStore.bgGradient }">
      <!-- 가독성 보정용 스크림(어두운 그라데이션)은 CSS ::before 로, 태양 글로우는 낮+화창일 때만 -->
      <div v-if="weatherStore.showSunGlow" class="sun-glow"></div>

      <div class="hero-content">
        <el-skeleton v-if="weatherStore.citiesLoading" class="hero-skeleton" :rows="6" animated />
        <el-alert
          v-else-if="weatherStore.citiesError"
          type="error"
          show-icon
          :closable="false"
          :title="weatherStore.citiesError"
        />

        <template v-else-if="weatherStore.weatherData">
        <div class="hero-top">
          <p class="eyebrow hero-eyebrow">오늘의 날씨</p>
          <p class="hero-location"><el-icon><Location /></el-icon> {{ weatherStore.weatherData.location }}</p>
        </div>

        <div v-if="weatherStore.heroAlert" class="alert-banner">
          <span class="alert-type">{{ weatherStore.heroAlert.level === 'warning' ? '경보' : '주의보' }}</span>
          <span class="alert-message">{{ weatherStore.heroAlert.message }}</span>
        </div>

        <div class="hero-main">
          <p class="hero-temp">
            {{ configStore.toDisplayTemp(weatherStore.weatherData.temp) }}<span>{{ configStore.unitSuffix }}</span>
          </p>
          <div class="hero-sub">
            <p class="hero-condition">{{ weatherStore.weatherData.condition }}</p>
            <p class="hero-minmax">
              최고 {{ configStore.toDisplayTemp(weatherStore.weatherData.tempMax) }}{{ configStore.unitSuffix }} ·
              최저 {{ configStore.toDisplayTemp(weatherStore.weatherData.tempMin) }}{{ configStore.unitSuffix }}
            </p>
            <p class="hero-feels">
              체감 {{ configStore.toDisplayTemp(weatherStore.weatherData.feelsLike) }}{{ configStore.unitSuffix }}
            </p>
          </div>
        </div>

        <p class="summary-card">{{ summaryText }}</p>

        <!-- 시간대별 기온 변화 그래프 - matplotlib의 dark_background 스타일 참고:
             전용 어두운 축 배경 + 점선 그리드 + y축 눈금 라벨을 갖춘 미니 차트 -->
        <div class="hourly-chart">
          <svg
            ref="chartContainerRef"
            :viewBox="`0 0 ${chartWidth} ${chartHeight}`"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient id="hourlyAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" :stop-color="weatherStore.lineColor" stop-opacity="0.3" />
                <stop offset="100%" :stop-color="weatherStore.lineColor" stop-opacity="0" />
              </linearGradient>
            </defs>

            <!-- 그리드: 최고/평균/최저 기온 위치에 점선을 긋고 왼쪽에 눈금 라벨을 붙인다 -->
            <template v-for="(grid, index) in gridLines" :key="index">
              <line
                :x1="chartPaddingLeft"
                :x2="chartWidth - chartPaddingRight"
                :y1="grid.y"
                :y2="grid.y"
                stroke="rgba(255, 255, 255, 0.16)"
                stroke-width="1"
                stroke-dasharray="3 3"
              />
              <text
                :x="chartPaddingLeft - 6"
                :y="grid.y"
                text-anchor="end"
                dominant-baseline="middle"
                class="chart-tick-label"
              >
                {{ grid.label }}
              </text>
            </template>

            <polygon :points="areaPoints" fill="url(#hourlyAreaFill)" />
            <polyline
              :points="linePoints"
              fill="none"
              :stroke="weatherStore.lineColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle
              v-for="(point, index) in hourlyPoints"
              :key="index"
              :cx="point.x"
              :cy="point.y"
              r="3.2"
              :fill="weatherStore.lineColor"
              stroke="rgba(9, 17, 28, 0.85)"
              stroke-width="1.2"
            />
          </svg>
        </div>

        <!-- 시간대별 예보 카드 리스트 -->
        <div class="hourly-list">
          <div class="hourly-item" v-for="(hour, index) in weatherStore.weatherData.hourly" :key="index">
            <p class="hourly-time">{{ hour.time }}</p>
            <div class="hourly-icon"><WeatherIcon :type="hour.icon" :size="22" /></div>
            <p class="hourly-temp">
              {{ configStore.toDisplayTemp(hour.temp) }}{{ configStore.unitSuffix }}
            </p>
            <p class="hourly-rain" v-if="hour.rain > 0">💧{{ hour.rain }}%</p>
          </div>
        </div>
        </template>
      </div>
    </header>

    <!-- 메인(검색/통계/주간예보/도시목록/지도) + 사이드(오늘의 날씨 이슈) 2단 레이아웃 -->
    <div class="content-columns">
      <div class="main-column">
        <BaseDashboardCard label="도시 검색" tinted>
          <SearchBar :search-query="searchQuery" @update-query="handleUpdateQuery" />
        </BaseDashboardCard>

        <!-- 요약 타일 -->
        <section class="stats">
          <div class="stat-tile">
            <p class="stat-num">{{ viewList.length }}</p>
            <p class="eyebrow">표시 중인 도시</p>
          </div>
          <div class="stat-tile tint-mint">
            <p class="stat-num">{{ configStore.toDisplayTemp(avgTemp) }}{{ configStore.unitSuffix }}</p>
            <p class="eyebrow">평균 기온</p>
          </div>
          <div class="stat-tile tint-sky">
            <p class="stat-num">{{ configStore.toDisplayTemp(maxTemp) }}{{ configStore.unitSuffix }}</p>
            <p class="eyebrow">최고 기온</p>
          </div>
        </section>

        <!-- [요구사항 2] 선택된 지역의 주간 예보 (OpenWeatherMap 무료 티어 한도상 보통 5~6일치) -->
        <BaseDashboardCard title="주간 예보">
          <WeeklyForecast v-if="weatherStore.weatherData" :weekly="weatherStore.weatherData.weekly" />
          <el-skeleton v-else :rows="3" animated />
        </BaseDashboardCard>

        <BaseDashboardCard title="지역별 날씨 현황">
          <template #actions>
            <div class="sort-group">
              <button :class="{ on: sortType === 'none' }" @click="sortType = 'none'">기본</button>
              <button :class="{ on: sortType === 'high' }" @click="sortType = 'high'">
                높은 기온순
              </button>
              <button :class="{ on: sortType === 'low' }" @click="sortType = 'low'">낮은 기온순</button>
            </div>
          </template>

          <el-skeleton v-if="weatherStore.citiesLoading" :rows="4" animated />
          <div class="card-grid" v-else-if="filteredWeatherList.length > 0">
            <WeatherCard
              v-for="item in viewList"
              :key="item.id"
              :city="item"
              :selected="selectedId === item.id"
              @select-card="selectCity"
              @click-detail="showDetail"
            />
          </div>

          <div v-else class="empty-box">
            <p class="empty-title">'{{ searchQuery }}' 와 일치하는 도시가 없습니다.</p>
            <p class="empty-desc">도시 이름의 일부만 입력해도 검색됩니다. 예: 서, 부산</p>
          </div>
        </BaseDashboardCard>

        <!-- [요구사항 1] 한반도 시도 단위 지도, 화살표로 특보 종류(폭염/호우/태풍 등) 전환 -->
        <KoreaWarningMap />
      </div>

      <!-- [요구사항] 사이드: 오늘의 날씨 이슈 + 관련 기사 / 오늘의 운세 / 제철음식 -->
      <aside class="side-column">
        <BaseDashboardCard title="오늘의 날씨 이슈">
          <div v-for="(issue, index) in weatherIssues" :key="index" class="issue-item">
            <div class="issue-icon"><WeatherIcon :type="issue.icon" :size="20" /></div>
            <div class="issue-body">
              <p class="issue-title">{{ issue.title }}</p>
              <p class="issue-message">{{ issue.message }}</p>

              <el-skeleton v-if="!issueArticles[index]" class="issue-articles-skeleton" :rows="2" animated />
              <div v-else class="issue-articles">
                <a
                  v-for="(article, aIndex) in issueArticles[index]"
                  :key="aIndex"
                  class="issue-article"
                  :href="article.link"
                  target="_blank"
                  rel="noopener"
                >
                  <p class="article-headline">{{ article.headline }}</p>
                  <p class="article-meta">{{ article.source }} · {{ formatPubDate(article.publishedAt) }}</p>
                </a>
              </div>
            </div>
          </div>
        </BaseDashboardCard>

        <!-- [요구사항 2] 오늘의 운세 (생년월일 입력) -->
        <DailyFortune />

        <!-- [요구사항 3] 제철음식 추천 -->
        <SeasonalFood />
      </aside>
    </div>

    <!-- 상태바 -->
    <footer class="status-bar">
      <span class="eyebrow">status</span>
      <span class="status-text">{{ selectedCityInfo }}</span>
    </footer>
  </div>
</template>

<style scoped>
.dashboard-wrapper {
  /* App.vue 의 main-content(padding: 20px)를 뚫고 나가 배경을 그 영역 전체 폭으로 채운다.
     100vw + calc(50% - 50vw) 방식은 세로 스크롤바 폭까지 vw에 포함되어 실제 뷰포트보다
     넓어지는 바람에 오른쪽이 잘려 보이는 버그가 있어, main-content의 고정 padding(20px)을
     상쇄하는 음수 마진으로 대체한다.
     안쪽 콘텐츠는 기존과 동일하게 1080px 언저리에서 가운데 정렬되도록 좌우 padding으로 폭을 맞춘다 */
  margin-left: -20px;
  margin-right: -20px;
  padding: 48px max(24px, calc(50% - 540px)) 64px;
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

/* 공통 라벨 (모노 대문자) */
.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

/* 히어로: 오늘의 날씨 (condition + 시간대에 따라 배경이 바뀐다) */
.hero {
  position: relative;
  overflow: hidden;
  padding: 32px 28px;
  border-radius: 16px;
  color: #ffffff;
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.25);
  transition: background 0.3s ease;
}

/* 배경이 밝을 때도 텍스트 가독성이 떨어지지 않도록 위쪽에 얇은 스크림을 깔아준다 */
.hero::before {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, rgba(0, 0, 0, 0.18), rgba(0, 0, 0, 0) 55%);
  pointer-events: none;
}

/* 낮 + 화창일 때만 보이는 은은한 태양 글로우 */
.sun-glow {
  position: absolute;
  top: -70px;
  right: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.9), rgba(255, 255, 255, 0) 70%);
  pointer-events: none;
}

/* 스크림/글로우보다 항상 위에 오도록 실제 콘텐츠를 감싸는 레이어 */
.hero-content {
  position: relative;
  z-index: 1;
}

/* el-skeleton 기본 회색 뼈대는 컬러풀한 히어로 배경 위에서 잘 안 보여 반투명 흰색으로 덮어쓴다 */
.hero-content :deep(.el-skeleton__item) {
  background: rgba(255, 255, 255, 0.25);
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
  display: flex;
  align-items: center;
  gap: 4px;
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

.summary-card {
  margin: 16px 0 0;
  padding: 14px 16px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.12);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: 14px;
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

/* matplotlib의 dark_background 스타일처럼, 히어로의 밝고 어두운 배경이 무엇이든 그래프는
   항상 이 고정된 어두운 축 배경 위에서만 대비되면 되도록 전용 패널을 둔다 */
.hourly-chart {
  margin-top: 28px;
  padding: 14px 4px 6px;
  border-radius: 12px;
  background: rgba(9, 17, 28, 0.55);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.hourly-chart svg {
  width: 100%;
  height: 120px;
  display: block;
}

.chart-tick-label {
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 9px;
  fill: rgba(255, 255, 255, 0.55);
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
  display: flex;
  justify-content: center;
  margin: 8px 0;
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

/* 메인(검색/통계/주간예보/목록/지도) + 사이드(오늘의 날씨 이슈) 2단 레이아웃 */
.content-columns {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-top: 20px;
  align-items: start;
}

.side-column {
  position: sticky;
  top: 88px;
}

/* BaseDashboardCard/WeatherCard/SearchBar 는 원래 불투명 흰 배경 테마인데,
   이 페이지에서만 유리(glass) 테마로 덮어써서 배경 그라데이션이 카드 뒤로 비치게 한다 */
.content-columns :deep(.dash-card) {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.content-columns :deep(.dash-card.tinted) {
  background: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.24);
}

.content-columns :deep(.dash-card-head) {
  border-bottom-color: rgba(255, 255, 255, 0.15);
}

.content-columns :deep(.dash-card-title) {
  color: #ffffff;
}

.content-columns :deep(.eyebrow) {
  color: rgba(255, 255, 255, 0.7);
}

.content-columns :deep(.weather-card) {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.content-columns :deep(.weather-card:hover) {
  border-color: rgba(255, 255, 255, 0.4);
}

.content-columns :deep(.weather-card.is-selected) {
  background: rgba(255, 255, 255, 0.22);
  border-color: rgba(255, 255, 255, 0.7);
}

.content-columns :deep(.card-status),
.content-columns :deep(.card-temp span) {
  color: rgba(255, 255, 255, 0.75);
}

.content-columns :deep(.card-bottom) {
  border-top-color: rgba(255, 255, 255, 0.15);
}

.content-columns :deep(.btn-detail) {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.content-columns :deep(.btn-detail:hover) {
  border-color: rgba(255, 255, 255, 0.6);
}

.content-columns :deep(.search-row input) {
  background: rgba(255, 255, 255, 0.15);
  border-color: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.content-columns :deep(.search-row input::placeholder) {
  color: rgba(255, 255, 255, 0.6);
}

.content-columns :deep(.search-hint) {
  color: rgba(255, 255, 255, 0.75);
}

.content-columns :deep(.search-hint strong) {
  color: #ffffff;
}

.content-columns :deep(.btn-dark) {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}

.content-columns :deep(.btn-dark:hover) {
  background: rgba(255, 255, 255, 0.32);
}

.issue-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
  color: inherit;
  text-decoration: none;
  border-radius: 6px;
  transition: background 0.15s ease;
}

.issue-item:hover {
  background: rgba(255, 255, 255, 0.06);
}

.issue-item:first-child {
  padding-top: 0;
}

.issue-item:last-child {
  padding-bottom: 14px;
  border-bottom: none;
}

.issue-icon {
  display: flex;
  align-items: center;
  margin-top: 2px;
  color: rgba(255, 255, 255, 0.9);
}

.issue-body {
  flex: 1;
  min-width: 0;
}

.issue-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.issue-message {
  margin: 4px 0 0;
  font-size: 12.5px;
  line-height: 1.5;
  color: rgba(255, 255, 255, 0.75);
}

.issue-articles-skeleton {
  margin-top: 10px;
}

.issue-articles-skeleton :deep(.el-skeleton__item) {
  background: rgba(255, 255, 255, 0.14);
}

.issue-articles {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 10px;
}

.issue-article {
  display: block;
  padding: 8px 10px;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.12);
  color: inherit;
  text-decoration: none;
  transition: background 0.15s ease;
}

.issue-article:hover {
  background: rgba(255, 255, 255, 0.16);
}

.article-headline {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.4;
}

.article-meta {
  margin: 4px 0 0;
  font-size: 11px;
  color: rgba(255, 255, 255, 0.6);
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

.stat-num {
  margin: 0 0 6px;
  font-size: 30px;
  font-weight: 600;
  letter-spacing: -0.03em;
  color: #ffffff;
}

/* 정렬 버튼 그룹 */
.sort-group {
  display: flex;
  gap: 4px;
  padding: 4px;
  background: rgba(255, 255, 255, 0.12);
  border-radius: 4px;
}

.sort-group button {
  padding: 7px 14px;
  border: none;
  border-radius: 4px;
  background: transparent;
  font-family: inherit;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.75);
  cursor: pointer;
}

.sort-group button.on {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

/* 카드 목록 */
.card-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

/* 검색 결과 없을 때 */
.empty-box {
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
@media (max-width: 960px) {
  .content-columns {
    grid-template-columns: 1fr;
  }

  .side-column {
    position: static;
  }
}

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
}
</style>
