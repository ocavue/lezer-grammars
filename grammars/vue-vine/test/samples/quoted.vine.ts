export function Panel() {
  const title = '.title { color: gray }'
  vineStyle('.panel { color: red }')
  vineStyle.scoped(".panel { margin: 0 }")
  return vine`<div class="panel">{{ title }}</div>`
}
