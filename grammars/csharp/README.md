# @lezer-grammars/csharp

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/csharp)](https://www.npmjs.com/package/@lezer-grammars/csharp)

A [C#](https://learn.microsoft.com/dotnet/csharp/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/csharp
```

## Usage

```ts
import { parser } from '@lezer-grammars/csharp'

const tree = parser.parse('var x = 42;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/csharp'

const csharp = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as csharp } from '@lezer-grammars/csharp'

const parsers = new Map([
  ['csharp', csharp],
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
