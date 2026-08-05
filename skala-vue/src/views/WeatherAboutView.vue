<script setup>
import { useRouter } from 'vue-router'
import { useWeatherStore } from '../stores/weatherStore'
import BaseDashboardCard from '../components/exercise/weather/BaseDashboardCard.vue'

const router = useRouter()

// [요구사항] 소개 페이지도 메인 대시보드와 같은 배경(시간대 x 날씨 조합 그라데이션)을 쓴다.
const weatherStore = useWeatherStore()

const goHome = () => {
  router.push('/')
}

// 과제 요구사항으로 구현한 기능
const coreFeatures = [
  {
    label: '기능 1',
    text: '도시 이름 검색과 기온 오름차순/내림차순 정렬 (SearchBar + 정렬 버튼 그룹)',
  },
  {
    label: '기능 2',
    text: '카드 클릭 시 하단 상태바 갱신, 상세보기 버튼 클릭 시 window.alert() 대신 Programmatic Navigation으로 상세 페이지 이동',
  },
  {
    label: '기능 3',
    text: 'Vue Router 동적 라우트(/weather/:cityId)와 라우터 지연 로딩, 정의되지 않은 경로를 위한 Catch-all 404 라우트',
  },
  {
    label: '기능 4',
    text: 'Pinia로 전역 상태 관리: 날씨 데이터를 담당하는 weatherStore, 온도 단위(섭씨/화씨) 설정을 담당하는 configStore와 네비게이션 바의 UnitToggler',
  },
  {
    label: '기능 5',
    text: 'watch/watchEffect로 상태바 문구·검색어 변화를 감지해 콘솔에 로그로 남기는 반응형 흐름 실습',
  },
]

// 과제와 관계 없이 스스로 구현한 추가 기능
const extraFeatures = [
  {
    label: '추가 1',
    text: '전체 목업 데이터를 걷어내고 OpenWeatherMap API로 16개 시/도 대표 도시의 현재 날씨·예보를 실시간으로 조회',
  },
  {
    label: '추가 2',
    text: '외부 차트 라이브러리 없이 순수 SVG로 직접 그린 시간대별 기온 변화 그래프, 3시간 간격 예보를 날짜별로 집계한 주간 예보',
  },
  {
    label: '추가 3',
    text: '공공데이터포털 기상청 기상특보 조회 API 연동 - 한반도 지도에서 강풍/호우/한파/건조/태풍/대설/황사/폭염/열대야 9종 특보를 화살표로 넘겨보고, 시/도 클릭 시 그 지역 대표 관측지의 실시간 날씨를 드로어로 확인',
  },
  {
    label: '추가 4',
    text: 'Google News RSS를 직접 파싱해 "오늘의 날씨 이슈"마다 관련 기사 2건(헤드라인·언론사·작성일자)을 실시간으로 인라인 표시',
  },
  {
    label: '추가 5',
    text: '생년월일을 입력하면 그 날짜와 오늘 날짜를 시드로 한 결정적 해시로 매일 다른 문구를 보여주는 "오늘의 운세" (재미로 보는 기능)',
  },
  {
    label: '추가 6',
    text: '오늘 날짜의 월(月)에 맞춘 제철음식 추천 큐레이션',
  },
  {
    label: '추가 7',
    text: 'Element Plus UI 라이브러리를 도입하고, 시간대(낮/노을/밤) x 날씨(화창/흐림/비/눈) 조합에 따라 배경·그래프 색이 자동으로 바뀌는 반투명 글래스 테마로 전체 화면 통일',
  },
]
</script>

<template>
  <div class="about-wrapper" :style="{ background: weatherStore.bgGradient }">
    <div class="about-content">
      <header class="about-hero">
        <p class="eyebrow">about / weather dashboard</p>
        <h1 class="about-title">이 서비스에 대하여</h1>
        <p class="about-desc">
          Weather Dashboard는 지역별 날씨 정보를 한눈에 확인하고, 도시를 검색하거나 기온순으로
          정렬하며, 원하는 지역의 상세 기상관측 정보를 조회할 수 있는 Vue 3 + Vue Router + Pinia
          실습 프로젝트입니다. 실습 과제 범위를 넘어, OpenWeatherMap과 기상청 공공데이터를 실시간으로
          연동해 실제 서비스에 가깝게 확장했습니다.
        </p>
      </header>

      <BaseDashboardCard title="과제 요구사항으로 구현한 기능">
        <div class="about-item" v-for="item in coreFeatures" :key="item.label">
          <p class="eyebrow">{{ item.label }}</p>
          <p>{{ item.text }}</p>
        </div>
      </BaseDashboardCard>

      <BaseDashboardCard title="과제와 별개로 직접 구현한 추가 기능">
        <div class="about-item" v-for="item in extraFeatures" :key="item.label">
          <p class="eyebrow">{{ item.label }}</p>
          <p>{{ item.text }}</p>
        </div>
      </BaseDashboardCard>

      <button class="btn-dark" @click="goHome">메인 대시보드로 돌아가기</button>
    </div>
  </div>
</template>

<style scoped>
/* [요구사항] 메인 대시보드(.dashboard-wrapper)와 동일한 배경/여백 처리 - main-content의
   좌우 padding(20px)을 음수 마진으로 상쇄해 배경을 뷰포트 폭 전체로 채운다 */
.about-wrapper {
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

.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 11px;
  font-weight: 500;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.7);
}

/* 히어로/카드/버튼을 전부 이 폭(720px)으로 가운데 정렬 - 각 요소에 개별로 max-width를 주지 않아도 된다 */
.about-content {
  max-width: 720px;
  margin: 0 auto;
}

.about-hero {
  padding-bottom: 28px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.about-title {
  margin: 12px 0 0;
  font-size: 34px;
  font-weight: 600;
  letter-spacing: -0.03em;
}

.about-desc {
  max-width: 560px;
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.8);
}

/* BaseDashboardCard 기본은 불투명 흰 배경 테마 - 대시보드(WeatherHomeView)와 동일한
   반투명 글래스 톤으로 덮어쓴다. .about-content는 카드를 감싸는 진짜 조상 엘리먼트라
   :deep() 후손 셀렉터가 정상 동작한다 (컴포넌트 태그에 직접 class를 주면 같은 엘리먼트에
   합쳐져 후손 관계가 성립하지 않는 것과 다른 경우). */
.about-content :deep(.dash-card) {
  background: rgba(255, 255, 255, 0.12);
  border-color: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

.about-content :deep(.dash-card-head) {
  border-bottom-color: rgba(255, 255, 255, 0.15);
}

.about-content :deep(.dash-card-title) {
  color: #ffffff;
}

.about-content :deep(.eyebrow) {
  color: rgba(255, 255, 255, 0.7);
}

.about-item {
  padding: 16px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.15);
}

.about-item:first-child {
  padding-top: 0;
}

.about-item:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.about-item p:not(.eyebrow) {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.9);
}

.btn-dark {
  display: block;
  margin: 32px 0 0;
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
  .about-wrapper {
    padding: 32px 16px 48px;
  }

  .about-title {
    font-size: 26px;
  }
}
</style>
