# @lezer-grammars/typespec

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/typespec)](https://www.npmjs.com/package/@lezer-grammars/typespec)

A [TypeSpec](https://typespec.io/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/typespec
```

## Usage

```ts
import { parser } from '@lezer-grammars/typespec'

const tree = parser.parse('model Pet { name: string; }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/typespec'

const typespec = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as typespec } from '@lezer-grammars/typespec'

const parsers = new Map([
  ['typespec', typespec],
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
