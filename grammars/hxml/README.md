# @lezer-grammars/hxml

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/hxml)](https://www.npmjs.com/package/@lezer-grammars/hxml)

An [HXML](https://haxe.org/manual/compiler-usage-hxml.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/hxml
```

## Usage

```ts
import { parser } from '@lezer-grammars/hxml'

const tree = parser.parse('--main Main')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/hxml'

const hxml = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as hxml } from '@lezer-grammars/hxml'

const parsers = new Map([
  ['hxml', hxml],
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
