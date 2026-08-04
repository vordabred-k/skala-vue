<script setup>
import ref from 'vue'
const count = ref(0)
const name = ref('홍길동')
const increment = () => {
  count.value++
}