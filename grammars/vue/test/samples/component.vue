<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <button :class="{ active: count > 0 }" @click="count++">
    Count: {{ count }}
  </button>
  <p v-if="count > 5">Many</p>
</template>

<style scoped>
button {
  color: red;
}
</style>
