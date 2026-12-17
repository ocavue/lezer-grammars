# @lezer-grammars/asciidoc

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/asciidoc)](https://www.npmjs.com/package/@lezer-grammars/asciidoc)

An [AsciiDoc](https://docs.asciidoctor.org/asciidoc/latest/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/asciidoc
```

## Usage

```ts
import { parser } from '@lezer-grammars/asciidoc'

const tree = parser.parse('= Field notes')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/asciidoc'

const asciidoc = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as asciidoc } from '@lezer-grammars/asciidoc'

const parsers = new Map([
  ['asciidoc', asciidoc],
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
