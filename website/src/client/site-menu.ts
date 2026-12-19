import {
  defineCustomElement,
  defineProps,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

function setupSiteMenu(host: HostElement): void {
  host.addEventListener('click', (event) => {
    if (event.target instanceof Element && event.target.closest('a')) {
      host.querySelector<HTMLElement>('[popover]')?.hidePopover()
    }
  })
}

class SiteMenuElement extends defineCustomElement(setupSiteMenu, defineProps({})) {}

registerCustomElement('lg-site-menu', SiteMenuElement)
