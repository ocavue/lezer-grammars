export function Notice() {
  vineStyle(css`.notice { display: flex; }`)
  vineStyle.scoped(scss`$gap: 2px; .notice { gap: $gap; }`)
  return vine`<aside class="notice"><slot /></aside>`
}
