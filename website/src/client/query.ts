export function query<T extends HTMLElement = HTMLElement>(root: HTMLElement, name: string): T {
  const element = root.querySelector<T>(`[data-${CSS.escape(name)}]`)
  if (!element) {
    throw new Error(`Missing data-${name}`)
  }
  return element
}
