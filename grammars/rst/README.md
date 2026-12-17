# @lezer-grammars/rst

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/rst)](https://www.npmjs.com/package/@lezer-grammars/rst)

A [reStructuredText](https://docutils.sourceforge.io/rst.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/rst
```

## Usage

```ts
import { parser } from '@lezer-grammars/rst'

const tree = parser.parse('Read **this** first.')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/rst'

const rst = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as rst } from '@lezer-grammars/rst'

const parsers = new Map([
  ['rst', rst],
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
