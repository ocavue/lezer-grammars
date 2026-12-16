const RESET_DELAY_MS = 1600

export function setupCopyButtons(): void {
  const announcer = document.querySelector('[data-announcer]')
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    const idle = button.querySelector<HTMLElement>('[data-copy-idle]')
    const done = button.querySelector<HTMLElement>('[data-copy-done]')
    let timer: ReturnType<typeof setTimeout> | undefined
    const show = (copied: boolean): void => {
      if (idle && done) {
        idle.hidden = copied
        done.hidden = !copied
      }
      if (announcer) {
        announcer.textContent = copied ? 'Copied to clipboard' : ''
      }
    }
    const copy = async (): Promise<void> => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '')
      } catch {
        return
      }
      clearTimeout(timer)
      show(true)
      timer = setTimeout(() => show(false), RESET_DELAY_MS)
    }
    button.addEventListener('click', () => void copy())
  }
}
