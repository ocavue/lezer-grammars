# @lezer-grammars/erb

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/erb)](https://www.npmjs.com/package/@lezer-grammars/erb)

An [ERB](https://docs.ruby-lang.org/en/master/ERB.html) (Embedded Ruby) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/erb
```

## Usage

```ts
import { parser } from '@lezer-grammars/erb'

const tree = parser.parse('<p><%= user.name %></p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/erb'

const erb = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as erb } from '@lezer-grammars/erb'

const parsers = new Map([
  ['erb', erb],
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
