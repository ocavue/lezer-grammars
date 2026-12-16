# @lezer-grammars/bicep

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/bicep)](https://www.npmjs.com/package/@lezer-grammars/bicep)

A [Bicep](https://learn.microsoft.com/en-us/azure/azure-resource-manager/bicep/file) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/bicep
```

## Usage

```ts
import { parser } from '@lezer-grammars/bicep'

const tree = parser.parse('param count int = 3')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/bicep'

const bicep = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as bicep } from '@lezer-grammars/bicep'

const parsers = new Map([
  ['bicep', bicep],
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
