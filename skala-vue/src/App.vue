<script setup>
// [과제 요구사항 2] 내비게이션 바(RouterLink) 및 메인 콘텐츠 영역(RouterView) 배치
// RouterLink / RouterView 는 main.js 에서 app.use(router) 시점에 전역 컴포넌트로 등록되므로 별도 import 불필요
import UnitToggler from './components/exercise/weather/UnitToggler.vue'
</script>

<template>
  <div class="app-shell">
    <nav class="nav-bar">
      <RouterLink to="/" class="nav-brand">🌤️ Weather Dashboard</RouterLink>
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

<style scoped>
.app-shell {
  min-height: 100vh;
  background: #ffffff;
}

.nav-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 18px 32px;
  border-bottom: 1px solid #ebebeb;
  background: #ffffff;
  position: sticky;
  top: 0;
  z-index: 10;
}

.nav-brand {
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
