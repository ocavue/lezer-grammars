import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

function setupSiteMenu(host: HostElement): void {
  onMount(host, () => {
    const controller = new AbortController()
    const hide = () => host.querySelector<HTMLElement>('[popover]')?.hidePopover()
    host.addEventListener(
      'click',
      (event) => {
        if (event.target instanceof Element && event.target.closest('a')) {
          hide()
        }
      },
      { signal: controller.signal },
    )
    matchMedia('(min-width: 48rem)').addEventListener('change', hide, { signal: controller.signal })
    return () => controller.abort()
  })
}

class SiteMenuElement extends defineCustomElement(setupSiteMenu, defineProps({})) {}

registerCustomElement('lg-site-menu', SiteMenuElement)
