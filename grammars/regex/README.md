# @lezer-grammars/regex

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/regex)](https://www.npmjs.com/package/@lezer-grammars/regex)

A [regular expression](https://tc39.es/ecma262/#sec-patterns) grammar for [Lezer](https://lezer.codemirror.net/). It parses the pattern text only, without the `/…/flags` delimiters.

## Install

```sh
npm install @lezer-grammars/regex
```

## Usage

```ts
import { parser } from '@lezer-grammars/regex'

const tree = parser.parse('(?<year>[0-9]{4})-(?<month>[0-9]{2})')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/regex'

const regex = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as regex } from '@lezer-grammars/regex'

const parsers = new Map([
  ['regex', regex],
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
