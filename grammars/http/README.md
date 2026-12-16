# @lezer-grammars/http

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/http)](https://www.npmjs.com/package/@lezer-grammars/http)

An [HTTP message](https://www.rfc-editor.org/rfc/rfc9112) grammar for [Lezer](https://lezer.codemirror.net/). It parses requests and responses, and several messages in one `.http` file separated by `###`. A body is parsed as JSON, XML, or HTML when its `Content-Type` says so.

## Install

```sh
npm install @lezer-grammars/http
```

## Usage

```ts
import { parser } from '@lezer-grammars/http'

const tree = parser.parse('GET /index.html HTTP/1.1\nHost: example.com\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/http'

const http = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as http } from '@lezer-grammars/http'

const parsers = new Map([
  ['http', http],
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
