# @lezer-grammars/markdown

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/markdown)](https://www.npmjs.com/package/@lezer-grammars/markdown)

A [Markdown](https://commonmark.org/) grammar for [Lezer](https://lezer.codemirror.net/), with the [GFM](https://github.github.com/gfm/) extensions.

## Install

```sh
npm install @lezer-grammars/markdown
```

## Usage

```ts
import { parser } from '@lezer-grammars/markdown'

const tree = parser.parse('# Hello\n\nSome *emphasis*.')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { defineLanguageFacet, Language, LanguageSupport } from '@codemirror/language'
import { parser } from '@lezer-grammars/markdown'

const markdown = new LanguageSupport(new Language(defineLanguageFacet(), parser))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as markdown } from '@lezer-grammars/markdown'

const parsers = new Map([
  ['markdown', markdown],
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

The parser of [`@lezer/markdown`](https://www.npmjs.com/package/@lezer/markdown) with its `GFM` extension. MIT, © Marijn Haverbeke and others.

## License

MIT
