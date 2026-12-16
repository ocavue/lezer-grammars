import { configureHtmlNesting, parser as htmlParser } from '@lezer-grammars/html'
import type { Input, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as vueParser } from './parser.gen.ts'

// Copied from https://code.haverbeke.berlin/codemirror/lang-vue/src/tag/0.1.3/src/vue.ts#L8-L61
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
  .configure({ wrap: configureHtmlNesting() })
  .configure({ dialect: 'selfClosing', wrap: parseMixed(mixVue) })
