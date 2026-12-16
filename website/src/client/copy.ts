const RESET_DELAY_MS = 1600

async function copy(button: HTMLButtonElement): Promise<void> {
  await navigator.clipboard.writeText(button.dataset.copy ?? '')
  const idle = button.querySelector<HTMLElement>('[data-copy-idle]')
  const done = button.querySelector<HTMLElement>('[data-copy-done]')
  if (idle && done) {
    idle.hidden = true
    done.hidden = false
    setTimeout(() => {
      idle.hidden = false
      done.hidden = true
    }, RESET_DELAY_MS)
  }
  const status = document.querySelector('[data-announcer]')
  if (status) {
    status.textContent = 'Copied to clipboard'
  }
}

export function setupCopyButtons(): void {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
    button.addEventListener('click', () => {
      void copy(button)
    })
  }
}
