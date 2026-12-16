import type { Parser, ParseWrapper } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/tag/6.4.12/src/html.ts#L18-L56
const nestedTags = [
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/typescript' || attrs.lang === 'ts'
    },
    parser: jsParser.configure({ dialect: 'ts' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/babel' || attrs.type === 'text/jsx'
    },
    parser: jsParser.configure({ dialect: 'jsx' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return attrs.type === 'text/typescript-jsx'
    },
    parser: jsParser.configure({ dialect: 'jsx ts' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return /^(?:importmap|speculationrules|application\/(?:.+\+)?json)$/i.test(attrs.type)
    },
    parser: jsParser.configure({ top: 'SingleExpression' }),
  },
  {
    tag: 'script',
    attrs(attrs: Record<string, string>) {
      return (
        !attrs.type ||
        /^(?:text|application)\/(?:x-)?(?:java|ecma)script$|^module$|^$/i.test(attrs.type)
      )
    },
    parser: jsParser,
  },
  {
    tag: 'style',
    attrs(attrs: Record<string, string>) {
      return (
        (!attrs.lang || attrs.lang === 'css') &&
        (!attrs.type || /^(?:text\/)?(?:x-)?(?:stylesheet|css)$/i.test(attrs.type))
      )
    },
    parser: cssParser,
  },
]

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/tag/6.4.12/src/complete.ts#L360-L364
const eventAttributes = (
  'beforeunload copy cut dragstart dragover dragleave dragenter dragend ' +
  'drag paste focus blur change click load mousedown mouseenter mouseleave ' +
  'mouseup keydown keyup resize scroll unload'
)
  .split(' ')
  .map((name) => 'on' + name)

export const stylesParser: Parser = cssParser.configure({ top: 'Styles' })

export function nestHtml(styleAttributeParser: Parser): ParseWrapper {
  return configureNesting(nestedTags, [
    { name: 'style', parser: styleAttributeParser },
    ...eventAttributes.map((name) => ({ name, parser: jsParser })),
  ])
}

/**
 * @internal
 */
export function configureHtmlNesting(): ParseWrapper {
  return nestHtml(stylesParser)
}
