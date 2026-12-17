# @lezer-grammars/mdc

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/mdc)](https://www.npmjs.com/package/@lezer-grammars/mdc)

A [MDC](https://github.com/nuxt-content/remark-mdc#syntax) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/mdc
```

## Usage

```ts
import { parser } from '@lezer-grammars/mdc'

const tree = parser.parse('# Hello\n\n:badge[New]')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { defineLanguageFacet, Language, LanguageSupport } from '@codemirror/language'
import { parser } from '@lezer-grammars/mdc'

const mdc = new LanguageSupport(new Language(defineLanguageFacet(), parser))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as mdc } from '@lezer-grammars/mdc'

const parsers = new Map([
  ['mdc', mdc],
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
