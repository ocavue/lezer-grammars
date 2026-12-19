import {
  defineCustomElement,
  defineProps,
  onMount,
  registerCustomElement,
  type HostElement,
} from '@aria-ui/core'

import { mdQuery } from './media.ts'

function setupSiteMenu(host: HostElement): void {
  onMount(host, () => {
    const menu = host.querySelector('dialog')
    if (!menu) {
      return
    }
    const controller = new AbortController()
    const options = { signal: controller.signal }
    host.addEventListener(
      'click',
      (event) => {
        if (!(event.target instanceof Element)) {
          return
        }
        if (event.target.closest('[data-menu-open]')) {
          menu.showModal()
        } else if (event.target.closest('dialog :is(a, button)')) {
          menu.close()
        }
      },
      options,
    )
    mdQuery.addEventListener('change', () => menu.close(), options)
    return () => controller.abort()
  })
}

class SiteMenuElement extends defineCustomElement(setupSiteMenu, defineProps({})) {}

registerCustomElement('lg-site-menu', SiteMenuElement)
