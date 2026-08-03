<script setup>
// [과제 요구사항 3] 부모로부터 검색어를 props 로 전달받아 표시
defineProps({
  searchQuery: { type: String, default: '' },
})

// [과제 요구사항 3] 검색 시 update-query 이벤트로 검색어를 부모에게 전달
const emit = defineEmits(['update-query'])

const onInput = (e) => emit('update-query', e.target.value)
const onReset = () => emit('update-query', '')
</script>

<template>
  <div class="search-bar">
    <div class="search-row">
      <input
        type="text"
        :value="searchQuery"
        @input="onInput"
        placeholder="검색할 도시 이름 입력 (예: 서울)"
        aria-label="도시 검색"
      />
      <button class="btn-dark" @click="onReset">초기화</button>
    </div>
    <p class="search-hint">
      검색 중인 도시:
      <strong>{{ searchQuery === '' ? '전체' : searchQuery }}</strong>
    </p>
  </div>
</template>

<style scoped>
.search-bar {
  max-width: 560px;
}

.search-row {
  display: flex;
  gap: 8px;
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

@media (max-width: 720px) {
  .search-row {
    flex-direction: column;
  }
}
</style>
