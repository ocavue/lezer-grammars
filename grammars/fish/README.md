# @lezer-grammars/fish

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/fish)](https://www.npmjs.com/package/@lezer-grammars/fish)

A [fish](https://fishshell.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/fish
```

## Usage

```ts
import { parser } from '@lezer-grammars/fish'

const tree = parser.parse('set -gx PATH ~/bin $PATH')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/fish'

const fish = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as fish } from '@lezer-grammars/fish'

const parsers = new Map([
  ['fish', fish],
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
