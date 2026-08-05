# skala-vue

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```

## Environment Variables

이 프로젝트는 API 키를 코드에 하드코딩하지 않고 환경 변수로 읽는다 (`.env.local`은 `.gitignore`의
`*.local` 규칙으로 Git에 커밋되지 않는다). `.env.example`을 복사해 `.env.local`로 저장하고 실제
키 값을 채워 넣으면 된다.

```sh
cp .env.example .env.local
```

- `VITE_OPENWEATHER_API_KEY`: [OpenWeatherMap](https://openweathermap.org/api) 무료 API 키
- `VITE_KMA_API_KEY`: 공공데이터포털 "기상청_기상특보 조회서비스" 일반 인증키 (Decoding 값)

## Deploy to GitHub Pages

정적 빌드 결과(`dist/`)를 `gh-pages` 브랜치로 올려 Node.js 서버 없이 GitHub Pages로 호스팅한다.

```sh
npm run build   # dist/ 생성 (SPA 새로고침 대응용 dist/404.html도 postbuild로 함께 생성)
npm run deploy  # dist/ 를 gh-pages 브랜치로 push
```

이후 저장소 Settings → Pages에서 Source를 `gh-pages` 브랜치 / `(root)`로 한 번 지정하면
`https://<github-user>.github.io/skala-vue/` 에서 서비스된다.

> 참고: 개발 서버(`npm run dev`)는 `vite.config.js`의 프록시로 CORS를 우회하지만, GitHub Pages는
> 순수 정적 호스팅이라 서버 프록시가 없다. OpenWeatherMap은 브라우저 직접 호출도 CORS를 허용해
> 배포 환경에서 그대로 동작하지만, 공공데이터포털(기상특보 지도)과 Google News RSS(오늘의 날씨
> 이슈 관련 기사)는 브라우저 직접 호출용 CORS를 허용하지 않아 배포 환경에서는 로딩 실패 상태로
> 표시될 수 있다. 두 기능 모두 실패 시 앱이 깨지지 않고 기존 에러/스켈레톤 UI로 대체된다.
