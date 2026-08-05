<script setup>
import { ref, onMounted, onUpdated, onUnmounted } from 'vue'
const count = ref(0)
let timerId = null
console.log('1. [setup] 컴포넌트가 메모리에 생성되었습니다. (DOM에 붙기 전)')
onMounted(() => {
    console.log('2. [onMounted] 컴포넌트가 DOM에 붙었습니다. (화면에 렌더링 완료)')
    timerId = setInterval(() => {
        count.value++
    }, 3000)
})
onUpdated(() => {
    console.log('3. [onUpdated] 컴포넌트가 업데이트 되었습니다. (DOM이 갱신됨)')
})
onUnmounted(() => {
    console.log('4. [onUnmounted] 컴포넌트가 DOM에서 제거되었습니다. (컴포넌트가 메모리에서 해제됨)')
    clearInterval(timerId)
})
</script>

<template>
    <div class="practice-section">
        <h2>라이프사이클 훅 실습</h2>
        <p>카운트: {{ count }}</p>
    </div>
</template>




