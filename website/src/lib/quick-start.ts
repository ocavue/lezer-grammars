export const LANG = '__LANG__'

export interface Snippet {
  id: string
  label: string
  install: string
  code: string
}

export const SNIPPETS: Snippet[] = [
  {
    id: 'parse',
    label: 'Parse',
    install: `npm install @lezer-grammars/${LANG}`,
    code: `import { parser } from '@lezer-grammars/${LANG}'

const tree = parser.parse(source)
console.log(tree.toString())`,
  },
  {
    id: 'codemirror',
    label: 'CodeMirror 6',
    install: `npm install @lezer-grammars/${LANG} @codemirror/language`,
    code: `import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/${LANG}'

const language = new LanguageSupport(LRLanguage.define({ parser }))`,
  },
  {
    id: 'prosemirror',
    label: 'ProseMirror',
    install: `npm install @lezer-grammars/${LANG} prosemirror-highlight @lezer/highlight`,
    code: `import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser } from '@lezer-grammars/${LANG}'

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content }) => parser.parse(content),
  }),
})`,
  },
  {
    id: 'highlight',
    label: '@lezer/highlight',
    install: `npm install @lezer-grammars/${LANG} @lezer/highlight`,
    code: `import { classHighlighter, highlightTree } from '@lezer/highlight'
import { parser } from '@lezer-grammars/${LANG}'

const tree = parser.parse(source)
highlightTree(tree, classHighlighter, (from, to, classes) => {
  console.log(source.slice(from, to), classes)
})`,
  },
]

export function fillText(template: string, id: string): string {
  return template.replaceAll(LANG, id)
}

export function fillHTML(html: string, id: string): string {
  return html.replaceAll(LANG, `<span data-lang>${id}</span>`)
}
