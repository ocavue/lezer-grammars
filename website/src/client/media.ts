import { media } from '../styles/media.stylex.ts'

export const mdQuery = /* @__PURE__ */ matchMedia(media.md.slice(7))
export const sidebarQuery = /* @__PURE__ */ matchMedia(media.sidebar.slice(7))
export const darkQuery = /* @__PURE__ */ matchMedia(media.dark.slice(7))
export const finePointerQuery = /* @__PURE__ */ matchMedia(media.fine.slice(7))
