# @lezer-grammars/wikitext

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/wikitext)](https://www.npmjs.com/package/@lezer-grammars/wikitext)

A [MediaWiki wikitext](https://www.mediawiki.org/wiki/Help:Formatting) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wikitext
```

## Usage

```ts
import { parser } from '@lezer-grammars/wikitext'

const tree = parser.parse("'''Bold''' and [[a link]]")
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wikitext'

const wikitext = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as wikitext } from '@lezer-grammars/wikitext'

const parsers = new Map([
  ['wikitext', wikitext],
  ['mediawiki', wikitext],
  ['wiki', wikitext],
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
