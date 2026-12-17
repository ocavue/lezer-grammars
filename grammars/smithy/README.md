# @lezer-grammars/smithy

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/smithy)](https://www.npmjs.com/package/@lezer-grammars/smithy)

A [Smithy](https://smithy.io/2.0/spec/idl.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/smithy
```

## Usage

```ts
import { parser } from '@lezer-grammars/smithy'

const tree = parser.parse('namespace example.books')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/smithy'

const smithy = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as smithy } from '@lezer-grammars/smithy'

const parsers = new Map([
  ['smithy', smithy],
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
