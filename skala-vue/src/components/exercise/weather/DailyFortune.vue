<script setup>
import { computed, ref } from 'vue'
import BaseDashboardCard from './BaseDashboardCard.vue'
import WeatherIcon from './WeatherIcon.vue'

// [요구사항 2] 실제 운세 API는 존재하지 않아서(존재할 수도 없음), 생년월일 + 오늘 날짜를 시드로 한
// 결정적 해시로 미리 준비한 문구 중 하나를 골라 보여주는 "재미로 보는" 목업/알고리즘 기능.
const FORTUNES = [
  '오늘은 맑은 하늘처럼 마음이 가벼워지는 하루가 될 거예요.',
  '작은 먹구름은 금방 지나가고, 오후엔 볕이 들 운이에요.',
  '바람이 좋은 소식을 실어다 줄 것 같아요.',
  '우산을 챙기듯 마음의 여유도 하나 챙겨보세요.',
  '어제보다 한 뼘 더 맑아지는 하루예요.',
  '뜻밖의 좋은 제안이 무지개처럼 나타날 수 있어요.',
  '느긋하게 흘러가는 구름처럼 오늘은 서두르지 않는 게 좋아요.',
  '햇살 같은 사람을 만나게 될 운이에요.',
  '작은 습도차에도 컨디션이 좌우되니 수분 보충을 챙기세요.',
  '오늘의 기압처럼 마음도 안정적으로 유지되는 하루.',
  '갑작스런 소나기처럼 반가운 연락이 올 수 있어요.',
  '바람이 잔잔한 날엔 미뤄둔 일을 시작하기 좋아요.',
  '맑음과 흐림이 반복되듯, 감정 기복에 여유를 가지세요.',
  '이슬비처럼 조용히 스며드는 행운이 있는 하루예요.',
  '따뜻한 햇볕처럼 주변 사람에게 다정해지는 하루.',
  '눈이 소복이 쌓이듯 노력이 차곡차곡 쌓이는 시기예요.',
  '천둥 뒤엔 맑음! 걱정했던 일이 잘 풀릴 거예요.',
  '무더위엔 페이스 조절이 중요하듯, 오늘은 무리하지 마세요.',
  '선선한 바람처럼 산뜻한 아이디어가 떠오를 수 있어요.',
  '안개가 걷히듯 헷갈렸던 일의 answer가 명확해져요.',
  '오늘은 우산보다 선글라스가 어울리는 밝은 하루.',
  '날씨만큼이나 변덕스러운 하루, 유연하게 대처하면 좋아요.',
  '첫눈 같은 설렘이 찾아올 수 있는 날이에요.',
  '구름 사이 햇살처럼, 힘든 와중에도 위안이 되는 순간이 있어요.',
]

const LUCKY_COLORS = ['하늘색', '노란색', '초록색', '주황색', '보라색', '하얀색']
const LUCKY_ITEMS = ['우산', '따뜻한 차', '선글라스', '가벼운 겉옷', '손난로', '부채']

function hashSeed(str) {
  let h = 0
  for (let i = 0; i < str.length; i++) {
    h = (h * 31 + str.charCodeAt(i)) >>> 0
  }
  return h
}

function toDateKey(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}${m}${d}`
}

const todayKey = toDateKey(new Date())

// [요구사항] 자체 캘린더의 "이전 달/다음 달" 버튼만으로는 생년월일처럼 수십 년을 거슬러
// 올라가는 입력이 너무 느려서, 연도/월 드릴다운 네비게이션이 기본 내장된 el-date-picker로 교체.
const birthDate = ref('') // 'YYYY-MM-DD'
const showResult = ref(false)

function onDateChange() {
  showResult.value = false
}

const birthDateLabel = computed(() => {
  if (!birthDate.value) return ''
  const [y, m, d] = birthDate.value.split('-')
  return `${y}년 ${Number(m)}월 ${Number(d)}일`
})

const fortuneResult = computed(() => {
  if (!birthDate.value) return null
  const seed = hashSeed(birthDate.value.replace(/-/g, '') + todayKey)
  return {
    message: FORTUNES[seed % FORTUNES.length],
    luckyColor: LUCKY_COLORS[seed % LUCKY_COLORS.length],
    luckyItem: LUCKY_ITEMS[(seed >> 3) % LUCKY_ITEMS.length],
  }
})
</script>

<template>
  <BaseDashboardCard title="오늘의 운세">
    <p class="fortune-hint">생년월일을 선택해보세요 · 재미로 보는 운세예요</p>

    <el-date-picker
      v-model="birthDate"
      type="date"
      value-format="YYYY-MM-DD"
      format="YYYY년 MM월 DD일"
      placeholder="생년월일을 선택하세요"
      class="glass-date-picker"
      popper-class="fortune-date-popper"
      @change="onDateChange"
    />

    <div class="fortune-actions">
      <span v-if="birthDate" class="fortune-selected">선택한 생년월일: {{ birthDateLabel }}</span>
      <span v-else class="fortune-selected placeholder">위에서 생년월일을 선택해주세요</span>
      <el-button class="glass-btn" :disabled="!birthDate" @click="showResult = true">오늘의 운세 보기</el-button>
    </div>

    <div v-if="showResult && fortuneResult" class="fortune-result">
      <WeatherIcon type="sunny" :size="22" />
      <div>
        <p class="fortune-message">{{ fortuneResult.message }}</p>
        <p class="fortune-lucky">
          행운의 색 <strong>{{ fortuneResult.luckyColor }}</strong> · 행운의 아이템
          <strong>{{ fortuneResult.luckyItem }}</strong>
        </p>
      </div>
    </div>
  </BaseDashboardCard>
</template>

<style scoped>
.fortune-hint {
  margin: 0 0 14px;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.65);
}

/* el-date-picker의 입력창 자체는 Teleport 되지 않으므로 :deep()으로 바로 스타일링된다.
   class="glass-date-picker"는 el-date-picker의 루트(=el-input__wrapper와 같은 엘리먼트)에
   그대로 붙으므로, 배경/테두리는 :deep() 없이 바로, 안쪽 <input>은 :deep()으로 접근한다. */
.glass-date-picker {
  width: 100%;
  background: rgba(255, 255, 255, 0.12) !important;
  border-color: rgba(255, 255, 255, 0.3) !important;
  box-shadow: none !important;
}

.glass-date-picker:deep(.el-input__inner) {
  color: #ffffff;
}

.glass-date-picker:deep(.el-input__inner::placeholder) {
  color: rgba(255, 255, 255, 0.55);
}

.glass-date-picker:deep(.el-input__prefix),
.glass-date-picker:deep(.el-input__suffix) {
  color: rgba(255, 255, 255, 0.7);
}

.fortune-actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}

.fortune-selected {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.85);
}

.fortune-selected.placeholder {
  color: rgba(255, 255, 255, 0.55);
}

/* Element Plus 기본 버튼(흰 배경)은 글래스 카드 위에서 붕 떠 보여서 반투명 유리 톤 하나로 통일한다
   (KoreaWarningMap의 nav-arrow/refresh-btn과 같은 톤) */
.glass-btn {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.3);
  color: #ffffff;
}

.glass-btn:hover {
  background: rgba(255, 255, 255, 0.26);
  border-color: rgba(255, 255, 255, 0.5);
  color: #ffffff;
}

.glass-btn.is-disabled,
.glass-btn.is-disabled:hover {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.15);
  color: rgba(255, 255, 255, 0.4);
}

.fortune-result {
  display: flex;
  gap: 10px;
  margin-top: 16px;
  padding: 14px 16px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.18);
}

.fortune-message {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.5;
}

.fortune-lucky {
  margin: 6px 0 0;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.75);
}

.fortune-lucky strong {
  color: #ffffff;
}
</style>

<!--
  el-date-picker의 팝업 패널(연도/월/일 선택)은 el-drawer처럼 document.body 로 teleport 되어
  scoped ":deep()"가 닿지 않는다. popper-class="fortune-date-popper" 로 넘긴 클래스는 패널을
  감싸는 팝퍼 바깥 컨테이너에 별도로 붙으므로(=진짜 후손 관계), 스코프 없는 전역 스타일에서
  일반 후손 셀렉터로 스타일링한다.
-->
<style>
.fortune-date-popper {
  --el-datepicker-bg-color: rgba(20, 32, 50, 0.97);
  --el-datepicker-text-color: rgba(255, 255, 255, 0.9);
  --el-datepicker-off-text-color: rgba(255, 255, 255, 0.35);
  --el-datepicker-header-text-color: #ffffff;
  --el-datepicker-icon-color: rgba(255, 255, 255, 0.8);
  --el-datepicker-inner-border-color: rgba(255, 255, 255, 0.15);
  --el-datepicker-border-color: rgba(255, 255, 255, 0.2);
  --el-fill-color-blank: transparent;
  background: rgba(20, 32, 50, 0.97) !important;
  border: 1px solid rgba(255, 255, 255, 0.2) !important;
  backdrop-filter: blur(16px);
}

.fortune-date-popper .el-picker-panel__body,
.fortune-date-popper .el-picker-panel {
  background: transparent;
  color: rgba(255, 255, 255, 0.9);
}

.fortune-date-popper .el-date-picker__header-label,
.fortune-date-popper .el-date-picker__prev-btn,
.fortune-date-popper .el-date-picker__next-btn {
  color: #ffffff;
}

.fortune-date-popper .el-date-table th {
  color: rgba(255, 255, 255, 0.6);
  border-bottom: solid 1px rgba(255, 255, 255, 0.15);
}

.fortune-date-popper .el-date-table td.today .el-date-table-cell__text {
  color: #ffd166;
}

.fortune-date-popper .el-date-table td.current:not(.disabled) .el-date-table-cell__text {
  background-color: #ffd166;
  color: #1b263b;
}

.fortune-date-popper .el-picker-panel__icon-btn {
  color: rgba(255, 255, 255, 0.75);
}

.fortune-date-popper .el-picker-panel__icon-btn:hover {
  color: #ffffff;
}
</style>
