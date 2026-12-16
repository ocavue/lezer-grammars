import type { Input, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting, parser as htmlParser } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as vueParser } from './parser.gen.ts'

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

// Copied from https://code.haverbeke.berlin/codemirror/lang-vue/src/commit/50efb40d5a538b9397953b4eb51d94d984ab9efa/src/vue.ts#L8-L61
const exprParser = jsParser.configure({ top: 'SingleExpression' })

const exprMixed = { parser: exprParser }

const textParser = vueParser.configure({
  wrap: parseMixed((node) => (node.name === 'InterpolationContent' ? exprMixed : null)),
})

const attrParser = vueParser.configure({
  wrap: parseMixed((node) => (node.name === 'AttributeScript' ? exprMixed : null)),
  top: 'Attribute',
})

const textMixed = { parser: textParser }
const attrMixed = { parser: attrParser }

function mixVue(node: SyntaxNodeRef, input: Input) {
  switch (node.name) {
    case 'Attribute':
      return /^(?:@|:|v-)/.test(input.read(node.from, node.from + 2)) ? attrMixed : null
    case 'Text':
      return textMixed
  }
  return null
}

export const parser: LRParser = htmlParser
  .configure({ wrap: configureNesting(nestedTags, nestedAttributes) })
  .configure({ dialect: 'selfClosing', wrap: parseMixed(mixVue) })
