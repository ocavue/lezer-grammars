# @lezer-grammars/batch

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/batch)](https://www.npmjs.com/package/@lezer-grammars/batch)

A [Windows batch file](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/cmd) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/batch
```

## Usage

```ts
import { parser } from '@lezer-grammars/batch'

const tree = parser.parse('@echo off')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/batch'

const batch = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as batch } from '@lezer-grammars/batch'

const parsers = new Map([
  ['bat', batch],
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
