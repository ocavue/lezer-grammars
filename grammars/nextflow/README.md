# @lezer-grammars/nextflow

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/nextflow)](https://www.npmjs.com/package/@lezer-grammars/nextflow)

A [Nextflow](https://www.nextflow.io/docs/latest/reference/syntax.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nextflow
```

## Usage

```ts
import { parser } from '@lezer-grammars/nextflow'

const tree = parser.parse('workflow { channel.of(1, 2).view() }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nextflow'

const nextflow = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as nextflow } from '@lezer-grammars/nextflow'

const parsers = new Map([
  ['nextflow', nextflow],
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
