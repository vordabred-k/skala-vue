<script setup>
import { ref } from 'vue'
const count = ref(0)
const name = ref('홍길동')
const increment = () => {
  count.value++
}
</script>

<template>
  <div class="practice-section">
    <h2>ref 기초 실습</h2>
    <p>이름: {{ name }}</p>
    <p>카운트: {{ count }}</p>
    <button @click="increment">+1</button>
  </div>
</template>
