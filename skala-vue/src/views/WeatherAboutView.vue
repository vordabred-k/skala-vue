<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const goHome = () => {
  router.push('/')
}
</script>

<template>
  <div class="about-wrapper">
    <header class="about-hero">
      <p class="eyebrow">about / weather dashboard</p>
      <h1 class="about-title">이 서비스에 대하여</h1>
      <p class="about-desc">
        Weather Dashboard 는 지역별 날씨 정보를 한눈에 확인하고, 도시를 검색하거나 기온순으로
        정렬하며, 원하는 지역의 상세 기상관측 정보를 조회할 수 있는 Vue 3 + Vue Router 실습
        프로젝트입니다.
      </p>
    </header>

    <section class="about-list">
      <div class="about-item">
        <p class="eyebrow">기능 1</p>
        <p>도시 이름 검색 및 기온순 정렬</p>
      </div>
      <div class="about-item">
        <p class="eyebrow">기능 2</p>
        <p>카드 클릭 시 상태바 갱신, 상세보기 버튼 클릭 시 상세 페이지로 이동</p>
      </div>
      <div class="about-item">
        <p class="eyebrow">기능 3</p>
        <p>Vue Router 동적 라우트(<code>/weather/:cityId</code>)와 라우터 지연 로딩 적용</p>
      </div>
    </section>

    <button class="btn-dark" @click="goHome">메인 대시보드로 돌아가기</button>
  </div>
</template>

<style scoped>
.about-wrapper {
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

.about-hero {
  padding-bottom: 28px;
  border-bottom: 1px solid #ebebeb;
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
  color: #666666;
}

.about-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
}

.about-item {
  padding: 20px 24px;
  border: 1px solid #ebebeb;
  border-radius: 4px;
}

.about-item p:not(.eyebrow) {
  margin: 6px 0 0;
  font-size: 15px;
}

.about-item code {
  padding: 2px 6px;
  border-radius: 3px;
  background: #f2f2f2;
  font-family: 'JetBrains Mono', ui-monospace, Menlo, monospace;
  font-size: 13px;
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
  .about-wrapper {
    padding: 32px 16px 48px;
  }

  .about-title {
    font-size: 26px;
  }
}
</style>
