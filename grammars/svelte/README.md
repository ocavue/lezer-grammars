# @lezer-grammars/svelte

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/svelte)](https://www.npmjs.com/package/@lezer-grammars/svelte)

A [Svelte](https://svelte.dev/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/svelte
```

## Usage

```ts
import { parser } from '@lezer-grammars/svelte'

const tree = parser.parse('{#if count > 0}<p>{count}</p>{/if}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/svelte'

const svelte = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as svelte } from '@lezer-grammars/svelte'

const parsers = new Map([
  ['svelte', svelte],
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
