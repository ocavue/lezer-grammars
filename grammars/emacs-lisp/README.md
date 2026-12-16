# @lezer-grammars/emacs-lisp

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/emacs-lisp)](https://www.npmjs.com/package/@lezer-grammars/emacs-lisp)

An [Emacs Lisp](https://www.gnu.org/software/emacs/manual/html_node/elisp/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/emacs-lisp
```

## Usage

```ts
import { parser } from '@lezer-grammars/emacs-lisp'

const tree = parser.parse('(defun square (x) (* x x))')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/emacs-lisp'

const emacsLisp = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as emacsLisp } from '@lezer-grammars/emacs-lisp'

const parsers = new Map([
  ['emacs-lisp', emacsLisp],
  // ... more languages
])

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content, language }) => {
      const parser = language ? parsers.get(language) : null
      return parser?.parse(content)
    },
  }),
})
```

## License

MIT
