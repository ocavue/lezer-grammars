# @lezer-grammars/po

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/po)](https://www.npmjs.com/package/@lezer-grammars/po)

A [PO](https://www.gnu.org/software/gettext/manual/html_node/PO-Files.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/po
```

## Usage

```ts
import { parser } from '@lezer-grammars/po'

const tree = parser.parse('msgid "Run"\nmsgstr "Exécuter"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/po'

const po = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as po } from '@lezer-grammars/po'

const parsers = new Map([
  ['po', po],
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
