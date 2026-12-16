# @lezer-grammars/gitignore

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gitignore)](https://www.npmjs.com/package/@lezer-grammars/gitignore)

A [gitignore](https://git-scm.com/docs/gitignore) grammar for [Lezer](https://lezer.codemirror.net/). It also reads `.dockerignore` and `.npmignore` files.

## Install

```sh
npm install @lezer-grammars/gitignore
```

## Usage

```ts
import { parser } from '@lezer-grammars/gitignore'

const tree = parser.parse('node_modules/')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gitignore'

const gitignore = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gitignore } from '@lezer-grammars/gitignore'

const parsers = new Map([
  ['gitignore', gitignore],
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
