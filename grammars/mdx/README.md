# @lezer-grammars/mdx

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/mdx)](https://www.npmjs.com/package/@lezer-grammars/mdx)

An [MDX](https://mdxjs.com/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/mdx
```

## Usage

```ts
import { parser } from '@lezer-grammars/mdx'

const tree = parser.parse('# Hello <Badge>new</Badge>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { defineLanguageFacet, Language, LanguageSupport } from '@codemirror/language'
import { parser } from '@lezer-grammars/mdx'

const mdx = new LanguageSupport(new Language(defineLanguageFacet(), parser))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as mdx } from '@lezer-grammars/mdx'

const parsers = new Map([
  ['mdx', mdx],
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

- [@lezer/markdown](https://code.haverbeke.berlin/lezer/markdown) by Marijn Haverbeke (MIT): the fenced code block parser is ported from it.

## License

MIT
