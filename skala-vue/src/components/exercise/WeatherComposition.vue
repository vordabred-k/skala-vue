<script setup>
import { ref, computed, watch, watchEffect } from 'vue'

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

// [과제 요구사항 2] 검색어가 도시 이름에 포함된 항목만 필터링한 computed 배열
const filteredWeatherList = computed(() => {
  const q = searchQuery.value.trim()
  if (q === '') return weatherList.value
  return weatherList.value.filter((item) => item.name.includes(q))
})

// [추가기능] 기온 정렬은 검색 결과(filteredWeatherList) 위에서 동작
const viewList = computed(() => {
  let list = filteredWeatherList.value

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

// [과제 요구사항 3] selectedCityInfo 감시 (watch): 상태바 문구가 바뀔 때마다 로그 작성
watch(selectedCityInfo, (newValue, oldValue) => {
  console.log(`[watch] selectedCityInfo 변경: "${oldValue}" -> "${newValue}"`)
})

// [과제 요구사항 3] searchQuery 감시 (watchEffect): 타이핑할 때마다 변하는 검색어를 추적
watchEffect(() => {
  console.log(`[watchEffect] searchQuery: "${searchQuery.value}"`)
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
    <!-- 상단 소개 -->
    <header class="hero">
      <p class="eyebrow">weather composition / vue 3</p>
      <div class="hero-row">
        <h1 class="hero-title">
          지역별 날씨를<br />
          한 화면에서 확인하세요
        </h1>
        <p class="hero-desc">
          도시 이름을 검색하거나 카드를 눌러 상세 정보를 확인할 수 있습니다. 기온 25도를 기준으로
          더움과 선선함을 자동으로 구분해 표시합니다.
        </p>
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
          <button :class="{ on: sortType === 'high' }" @click="sortType = 'high'">
            높은 기온순
          </button>
          <button :class="{ on: sortType === 'low' }" @click="sortType = 'low'">낮은 기온순</button>
        </div>
      </div>

      <!--
        [과제 요구사항 4] 검색 결과 표시
        - 검색어가 비었을 때: filteredWeatherList 는 원본 weatherList 를 그대로 반환
        - 검색어와 일치하는 데이터가 있을 때: 필터링된 데이터만 반환
        - 검색어와 일치하는 데이터가 없을 때: empty-box 안내 문구 출력
      -->
      <div class="card-grid" v-if="filteredWeatherList.length > 0">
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
.dashboard-wrapper {
  max-width: 1080px;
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

/* 상단 소개 */
.hero {
  padding-bottom: 40px;
  border-bottom: 1px solid #ebebeb;
}

.hero-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 40px;
  margin-top: 20px;
}

.hero-title {
  margin: 0;
  font-size: 44px;
  font-weight: 600;
  line-height: 1.15;
  letter-spacing: -0.03em;
}

.hero-desc {
  max-width: 320px;
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid #ebebeb;
  font-size: 14px;
  line-height: 1.6;
  color: #666666;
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

  .hero-title {
    font-size: 32px;
  }

  .hero-row {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }

  .hero-desc {
    max-width: none;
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
