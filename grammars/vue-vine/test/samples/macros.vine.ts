export function Counter() {
  const count = vineModel<number>()
  vineExpose({ count })
  return vine`<button @click="count++">{{ count }}</button>`
}
