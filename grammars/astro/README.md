# @lezer-grammars/astro

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/astro)](https://www.npmjs.com/package/@lezer-grammars/astro)

An [Astro](https://docs.astro.build/en/basics/astro-components/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/astro
```

## Usage

```ts
import { parser } from '@lezer-grammars/astro'

const tree = parser.parse('<h1>{title}</h1>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/astro'

const astro = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as astro } from '@lezer-grammars/astro'

const parsers = new Map([
  ['astro', astro],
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

- [@lezer/html](https://github.com/lezer-parser/html) by Marijn Haverbeke (MIT): the element tokenizer and the element context tracker are ported from it.
- [Svelte](https://github.com/sveltejs/svelte) by the Svelte contributors (MIT): the table of elements that an open tag closes is copied from its `html-tree-validation.js`.

## License

MIT
