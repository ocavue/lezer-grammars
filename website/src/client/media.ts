import { media } from '../styles/media.stylex.ts'

export const mdQuery = matchMedia(media.md.replace('@media ', ''))
export const sidebarQuery = matchMedia(media.sidebar.replace('@media ', ''))
