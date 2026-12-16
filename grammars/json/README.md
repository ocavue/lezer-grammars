# @lezer-grammars/json

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/json)](https://www.npmjs.com/package/@lezer-grammars/json)

A [JSON](https://www.json.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/json
```

## Usage

```ts
import { parser } from '@lezer-grammars/json'

const tree = parser.parse('{"port": 3306}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/json'

const json = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as json } from '@lezer-grammars/json'

const parsers = new Map([
  ['json', json],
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

## Credits

A re-export of [`@lezer/json`](https://www.npmjs.com/package/@lezer/json). MIT, © Marijn Haverbeke, Arun Srinivasan, and others.

## License

MIT
