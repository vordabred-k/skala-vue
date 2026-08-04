<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="not-found-wrapper">
    <p class="eyebrow">404</p>
    <h1 class="not-found-title">페이지를 찾을 수 없습니다.</h1>
    <p class="not-found-desc">요청하신 주소가 존재하지 않거나 이동되었을 수 있습니다.</p>
    <button class="btn-dark" @click="goHome">메인 대시보드로 돌아가기</button>
  </div>
</template>

<style scoped>
.not-found-wrapper {
  max-width: 480px;
  margin: 96px auto 0;
  padding: 0 24px;
  text-align: center;
  font-family:
    'Pretendard',
    'Inter',
    -apple-system,
    BlinkMacSystemFont,
    sans-serif;
}

.eyebrow {
  margin: 0;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  color: #999999;
}

.not-found-title {
  margin: 12px 0 0;
  font-size: 26px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: #0a0a0a;
}

.not-found-desc {
  margin: 12px 0 0;
  font-size: 14px;
  color: #666666;
}

.btn-dark {
  margin-top: 28px;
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
</style>
