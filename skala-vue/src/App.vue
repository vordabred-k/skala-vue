<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
// [과제 요구사항 2] 내비게이션 바(RouterLink) 및 메인 콘텐츠 영역(RouterView) 배치
// RouterLink / RouterView 는 main.js 에서 app.use(router) 시점에 전역 컴포넌트로 등록되므로 별도 import 불필요
import UnitToggler from './components/exercise/weather/UnitToggler.vue'
import WeatherIcon from './components/exercise/weather/WeatherIcon.vue'
import { useWeatherStore } from './stores/weatherStore'

const route = useRoute()
const weatherStore = useWeatherStore()

// [요구사항] 홈/소개/상세 페이지 모두 nav bar와 좌우 여백까지 같은 배경(글래스 테마)을 쓴다.
// 404 페이지만 별도 안내용 흰 배경 레이아웃을 유지한다.
const THEMED_ROUTE_NAMES = ['weather-home', 'weather-about', 'weather-detail']
const isThemed = computed(() => THEMED_ROUTE_NAMES.includes(route.name))
const shellBackground = computed(() => (isThemed.value ? weatherStore.bgGradient : '#ffffff'))
</script>

<template>
  <div class="app-shell" :style="{ background: shellBackground }">
    <nav class="nav-bar" :class="{ 'is-themed': isThemed }" :style="{ background: shellBackground }">
      <RouterLink to="/" class="nav-brand">
        <WeatherIcon type="sunny" :size="18" />
        Weather Dashboard
      </RouterLink>
      <div class="nav-right">
        <div class="nav-links">
          <RouterLink to="/" class="nav-link">홈</RouterLink>
          <RouterLink to="/about" class="nav-link">서비스 소개</RouterLink>
        </div>
        <!-- [Pinia 과제 요구사항 2] Navigation Bar 옆에 UnitToggler 배치 -->
        <UnitToggler />
      </div>
    </nav>

    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<style>
/* body 기본 마진이 남아있으면 .app-shell 배경이 뷰포트 끝까지 닿지 못하고
   양옆(과 위아래)에 흰 여백이 남는다 - 전역으로 한 번만 리셋한다 */
html,
body {
  margin: 0;
  padding: 0;
}

* {
  box-sizing: border-box;
}
</style>

<style scoped>
.app-shell {
  min-height: 100vh;
  transition: background 0.3s ease;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 32px;
  border-bottom: 1px solid #ebebeb;
  position: sticky;
  top: 0;
  z-index: 10;
  transition:
    background 0.3s ease,
    border-color 0.3s ease;
}

.nav-brand {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #0a0a0a;
  text-decoration: none;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.nav-links {
  display: flex;
  gap: 4px;
}

.nav-link {
  padding: 8px 14px;
  border-radius: 4px;
  font-size: 14px;
  font-weight: 500;
  color: #666666;
  text-decoration: none;
  transition:
    background 0.15s ease,
    color 0.15s ease;
}

.nav-link:hover {
  background: #f2f2f2;
  color: #0a0a0a;
}

.nav-link.router-link-active {
  background: #010120;
  color: #ffffff;
}

/* 홈 대시보드일 때는 nav bar도 히어로와 같은 반투명 글래스 톤으로 */
.nav-bar.is-themed {
  border-bottom-color: rgba(255, 255, 255, 0.15);
}

.nav-bar.is-themed .nav-brand {
  color: #ffffff;
}

.nav-bar.is-themed .nav-link {
  color: rgba(255, 255, 255, 0.75);
}

.nav-bar.is-themed .nav-link:hover {
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
}

.nav-bar.is-themed .nav-link.router-link-active {
  background: rgba(255, 255, 255, 0.22);
  color: #ffffff;
}

.nav-bar.is-themed :deep(.unit-label) {
  color: rgba(255, 255, 255, 0.7);
}

.nav-bar.is-themed :deep(.unit-buttons) {
  background: rgba(255, 255, 255, 0.12);
}

.nav-bar.is-themed :deep(.unit-buttons button) {
  color: rgba(255, 255, 255, 0.75);
}

.nav-bar.is-themed :deep(.unit-buttons button.on) {
  background: rgba(255, 255, 255, 0.25);
  color: #ffffff;
}

.main-content {
  padding: 20px;
}

@media (max-width: 720px) {
  .nav-bar {
    flex-wrap: wrap;
    padding: 14px 16px;
  }

  .nav-right {
    flex-wrap: wrap;
    gap: 10px;
  }
}
</style>
