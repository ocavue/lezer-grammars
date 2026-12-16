# @lezer-grammars/reg

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/reg)](https://www.npmjs.com/package/@lezer-grammars/reg)

A [Windows Registry (.reg)](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/reg-export) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/reg
```

## Usage

```ts
import { parser } from '@lezer-grammars/reg'

const tree = parser.parse('Windows Registry Editor Version 5.00')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/reg'

const reg = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as reg } from '@lezer-grammars/reg'

const parsers = new Map([
  ['reg', reg],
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
