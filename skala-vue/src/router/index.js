import { createRouter, createWebHistory } from 'vue-router'

// [과제 요구사항 1] 라우터 지연 로딩(Lazy Loading) 적용 - 각 라우트는 실제로 방문할 때만 청크가 로드됨
const routes = [
  {
    path: '/',
    name: 'weather-home',
    component: () => import('../views/WeatherHomeView.vue'),
  },
  {
    path: '/about',
    name: 'weather-about',
    component: () => import('../views/WeatherAboutView.vue'),
  },
  {
    path: '/weather/:cityId',
    name: 'weather-detail',
    component: () => import('../views/WeatherDetailView.vue'),
    props: true,
  },
  // [과제 요구사항 1] Catch-all Route - 정의되지 않은 모든 경로를 NotFoundView 로 연결
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('../views/NotFoundView.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

export default router
