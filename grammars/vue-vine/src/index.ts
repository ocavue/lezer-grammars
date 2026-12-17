import { parser as css } from '@lezer-grammars/css'
import { parser as less } from '@lezer-grammars/less'
import { parser as postcss } from '@lezer-grammars/postcss'
import { parser as scss } from '@lezer-grammars/sass'
import { parser as stylus } from '@lezer-grammars/stylus'
import { parser as vue } from '@lezer-grammars/vue'
import { parseMixed, type Input, type SyntaxNode } from '@lezer/common'
import { parser as javascript } from '@lezer/javascript'
import type { LRParser } from '@lezer/lr'

const styles = new Map([
  ['css', css],
  ['less', less],
  ['postcss', postcss],
  ['sass', scss.configure({ dialect: 'indented' })],
  ['scss', scss],
  ['stylus', stylus],
])

function language(template: SyntaxNode, input: Input) {
  let args = template.parent
  let style = css
  if (args?.name === 'TaggedTemplateExpression') {
    const tag = args.firstChild
    if (tag?.name !== 'VariableName') return null
    const name = input.read(tag.from, tag.to)
    if (name === 'vine') return vue
    const parser = styles.get(name)
    if (!parser) return null
    style = parser
    args = args.parent
  }
  if (args?.name !== 'ArgList' || args.parent?.name !== 'CallExpression') return null
  let callee = args.parent.firstChild
  if (callee?.name === 'MemberExpression') {
    const property = callee.lastChild
    if (property?.name !== 'PropertyName' || input.read(property.from, property.to) !== 'scoped')
      return null
    callee = callee.firstChild
  }
  return callee?.name === 'VariableName' && input.read(callee.from, callee.to) === 'vineStyle'
    ? style
    : null
}

export const parser: LRParser = javascript.configure({
  dialect: 'ts',
  wrap: parseMixed((node, input) => {
    if (node.name !== 'TemplateString' || node.to - node.from <= 2) return null
    const template = node.node
    if (template.getChild('Interpolation')) return null
    const parser = language(template, input)
    if (!parser) return null
    const to = input.read(node.to - 1, node.to) === '`' ? node.to - 1 : node.to
    return { parser, overlay: [{ from: node.from + 1, to }] }
  }),
})
