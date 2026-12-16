import { parseMixed } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting, parser as htmlParser } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as templateParser } from './parser.gen.ts'

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/commit/de1fbd825c6f5b2a3d4c7a6bceba328b8e4ad036/src/html.ts#L18-L56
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

// Copied from https://code.haverbeke.berlin/codemirror/lang-html/src/commit/de1fbd825c6f5b2a3d4c7a6bceba328b8e4ad036/src/complete.ts#L360-L364
const eventAttributes = (
  'beforeunload copy cut dragstart dragover dragleave dragenter dragend ' +
  'drag paste focus blur change click load mousedown mouseenter mouseleave ' +
  'mouseup keydown keyup resize scroll unload'
)
  .split(' ')
  .map((name) => 'on' + name)

const nestedAttributes = [
  { name: 'style', parser: cssParser.configure({ top: 'Styles' }) },
  ...eventAttributes.map((name) => ({ name, parser: jsParser })),
]

const contentParser = htmlParser.configure({
  wrap: configureNesting(nestedTags, nestedAttributes),
})

// Copied from https://code.haverbeke.berlin/codemirror/lang-liquid/src/commit/2afa0e21101505fdf5f433c14c5f757f90115179/src/liquid.ts#L71-L78
export const parser: LRParser = templateParser.configure({
  wrap: parseMixed((node) => {
    return node.type.isTop
      ? {
          parser: contentParser,
          overlay: (child) => child.name === 'Text' || child.name === 'RawText',
        }
      : null
  }),
})
