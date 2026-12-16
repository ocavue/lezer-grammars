# @lezer-grammars/apache

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/apache)](https://www.npmjs.com/package/@lezer-grammars/apache)

An [Apache HTTP Server configuration](https://httpd.apache.org/docs/current/configuring.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/apache
```

## Usage

```ts
import { parser } from '@lezer-grammars/apache'

const tree = parser.parse('ServerName example.com')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/apache'

const apache = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as apache } from '@lezer-grammars/apache'

const parsers = new Map([
  ['apache', apache],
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
