# @lezer-grammars/nginx

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/nginx)](https://www.npmjs.com/package/@lezer-grammars/nginx)

An [nginx](https://nginx.org/en/docs/) configuration grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nginx
```

## Usage

```ts
import { parser } from '@lezer-grammars/nginx'

const tree = parser.parse('worker_processes auto;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nginx'

const nginx = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as nginx } from '@lezer-grammars/nginx'

const parsers = new Map([
  ['nginx', nginx],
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
