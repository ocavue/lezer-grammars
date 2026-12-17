import { computed, ref } from 'vue'

export function ReadingList(props: { titles: string[] }) {
  const query = ref('')
  const matches = computed(() =>
    props.titles.filter(title => title.includes(query.value)),
  )

  vineStyle.scoped(`
    .books { padding: 1rem; }
    input { width: 100%; }
  `)

  return vine`
    <section class="books">
      <input v-model="query" placeholder="Find a book" />
      <ul v-if="matches.length">
        <li v-for="title in matches" :key="title">{{ title }}</li>
      </ul>
      <p v-else>No matches</p>
    </section>
  `
}
