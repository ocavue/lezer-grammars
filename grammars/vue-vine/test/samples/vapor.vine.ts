export function Status() {
  const message = 'Ready'
  return vine.vapor`<p>{{ message }}</p>`
}
