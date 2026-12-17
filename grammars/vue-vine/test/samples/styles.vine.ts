export function Notice() {
  vineStyle(css`.notice { display: flex; }`)
  vineStyle.scoped(scss`$gap: 2px; .notice { gap: $gap; }`)
  vineStyle(less`@pad: 4px; .notice { padding: @pad; }`)
  vineStyle(postcss`.notice { color: var(--ink); }`)
  vineStyle(sass`
.notice
  position: relative
`)
  vineStyle(stylus`
.notice
  opacity 0.9
`)
  return vine`<aside class="notice"><slot /></aside>`
}
