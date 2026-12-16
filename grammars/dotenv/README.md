# @lezer-grammars/dotenv

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/dotenv)](https://www.npmjs.com/package/@lezer-grammars/dotenv)

A [dotenv](https://github.com/motdotla/dotenv) (`.env` file) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/dotenv
```

## Usage

```ts
import { parser } from '@lezer-grammars/dotenv'

const tree = parser.parse('PORT=3000')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/dotenv'

const dotenv = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as dotenv } from '@lezer-grammars/dotenv'

const parsers = new Map([
  ['dotenv', dotenv],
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
