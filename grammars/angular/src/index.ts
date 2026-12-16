import type { Input, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as cssParser } from '@lezer/css'
import { configureNesting, parser as htmlParser } from '@lezer/html'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as baseParser } from './parser.gen.ts'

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

const htmlWithNesting = htmlParser.configure({
  dialect: 'selfClosing',
  wrap: configureNesting(nestedTags, nestedAttributes),
})

// Copied from https://github.com/codemirror/lang-angular/blob/55bf1cdebf806484d223c694f8b84584a54d5794/src/angular.ts#L8-L69
const exprParser = jsParser.configure({ top: 'SingleExpression' })

const exprMixed = { parser: exprParser }
const statementMixed = { parser: jsParser }

const textParser = baseParser.configure({
  wrap: parseMixed((node) => (node.name === 'InterpolationContent' ? exprMixed : null)),
})

const attrParser = baseParser.configure({
  wrap: parseMixed((node) => {
    return node.name === 'InterpolationContent'
      ? exprMixed
      : node.name !== 'AttributeInterpolation'
        ? null
        : node.node.parent?.name === 'StatementAttributeValue'
          ? statementMixed
          : exprMixed
  }),
  top: 'Attribute',
})

const textMixed = { parser: textParser }
const attrMixed = { parser: attrParser }

function mixAngular(node: SyntaxNodeRef, input: Input) {
  switch (node.name) {
    case 'Attribute':
      return /^[*#([]|\{\{/.test(input.read(node.from, node.to)) ? attrMixed : null
    case 'Text':
      return textMixed
  }
  return null
}

export const parser: LRParser = htmlWithNesting.configure({
  wrap: parseMixed(mixAngular),
})
