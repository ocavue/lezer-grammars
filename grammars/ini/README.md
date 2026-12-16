# @lezer-grammars/ini

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ini)](https://www.npmjs.com/package/@lezer-grammars/ini)

An INI grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ini
```

## Usage

```ts
import { parser } from '@lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import type { LRParser } from '@lezer/lr'
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as js } from '@lezer-grammars/javascript'
import { parser as ini } from '@lezer-grammars/ini'

const parsers: Record<string, LRParser> = {
  'ini': ini,
  'javascript': js,
  // ... more languages
}

const highlightPlugin = createHighlightPlugin({
  parser: createParser({
    highlighter: classHighlighter,
    parse: ({ content, language }) => {
      const parser = language ? parsers[language] : undefined
      return parser?.parse(content)
    },
  }),
})
```

## License

MIT
