<script setup lang="ts">
import { computed, ref } from 'vue'

const props = defineProps<{ items: string[] }>()
const query = ref('')
const matches = computed(() =>
  props.items.filter((item) => item.toLowerCase().includes(query.value.toLowerCase())),
)
</script>

<template>
  <label>
    Filter
    <input v-model.trim="query" :placeholder="`${items.length} items`" />
  </label>
  <ul v-if="matches.length > 0">
    <li v-for="item in matches" :key="item" :class="{ active: item === query }" @click="query = item">
      {{ item }}
    </li>
  </ul>
  <p v-else>No matches for “{{ query }}”.</p>
</template>

<style scoped>
.active {
  font-weight: 600;
}
</style>
