import { GFM, parser as commonmarkParser } from '@lezer/markdown'
import type { MarkdownParser } from '@lezer/markdown'

export const parser: MarkdownParser = /* @__PURE__ */ commonmarkParser.configure(GFM)
