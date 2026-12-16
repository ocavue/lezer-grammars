import { configureHtmlNesting, parser as htmlParser } from '@lezer-grammars/html'
import type { Input, SyntaxNodeRef } from '@lezer/common'
import { parseMixed } from '@lezer/common'
import { parser as jsParser } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

import { parser as baseParser } from './parser.gen.ts'

const htmlWithNesting = htmlParser.configure({
  dialect: 'selfClosing',
  wrap: configureHtmlNesting(),
})

// Copied from https://github.com/codemirror/lang-angular/blob/0.1.4/src/angular.ts#L8-L69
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
