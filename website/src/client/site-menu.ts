import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

const desktopQuery = matchMedia('(min-width: 48rem)')

function setupSiteMenu(host: HostElement): void {
  const hide = () => host.querySelector<HTMLElement>('[popover]')?.hidePopover()
  host.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      hide()
    }
  })
  desktopQuery.addEventListener('change', hide)
}

class SiteMenuElement extends defineCustomElement(setupSiteMenu, defineProps({})) {}

registerCustomElement('lg-site-menu', SiteMenuElement)
