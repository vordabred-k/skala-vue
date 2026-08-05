import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
  // GitHub Pages는 https://<user>.github.io/skala-vue/ 서브경로에서 서비스되므로,
  // build 시에만 base를 그 경로로 맞춘다 (로컬 dev 서버는 그대로 루트 경로 사용).
  base: command === 'build' ? '/skala-vue/' : '/',
  plugins: [
    vue(),
    vueDevTools(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    proxy: {
      // 공공데이터포털 기상청 API·Google News RSS는 브라우저 직접 호출 시 CORS로 막혀서
      // dev 서버에서만 우회한다. GitHub Pages 같은 정적 호스팅에는 서버가 없어 이 프록시가
      // 존재하지 않으므로, 프로덕션 빌드에서는 각 서비스 파일(openWeatherService/
      // kmaWeatherWarningService/newsService)이 이 경로 대신 실제 호스트로 직접 요청한다.
      // KMA·뉴스는 실제 호스트도 CORS를 허용하지 않아 배포 환경에서는 여전히 동작하지
      // 않을 수 있고, 이미 만들어둔 로딩/에러 상태로 안전하게 대체된다.
      '/api/kma': {
        target: 'https://apis.data.go.kr',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/kma/, ''),
      },
      // OpenWeatherMap 실시간 날씨 (CORS 지원 여부가 자료마다 엇갈려 안전하게 프록시로 우회)
      '/api/owm': {
        target: 'https://api.openweathermap.org',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/owm/, ''),
      },
      // 오늘의 날씨 이슈 관련 기사(헤드라인/언론사/작성일자)용 Google News RSS
      '/api/news': {
        target: 'https://news.google.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/news/, ''),
      },
    },
  },
}))
