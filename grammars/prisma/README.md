# @lezer-grammars/prisma

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/prisma)](https://www.npmjs.com/package/@lezer-grammars/prisma)

A [Prisma schema](https://www.prisma.io/docs/orm/reference/prisma-schema-reference) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/prisma
```

## Usage

```ts
import { parser } from '@lezer-grammars/prisma'

const tree = parser.parse('model User { id Int @id }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/prisma'

const prisma = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as prisma } from '@lezer-grammars/prisma'

const parsers = new Map([
  ['prisma', prisma],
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
