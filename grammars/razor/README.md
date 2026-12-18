# @lezer-grammars/razor

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/razor)](https://www.npmjs.com/package/@lezer-grammars/razor)

A [Razor](https://learn.microsoft.com/aspnet/core/mvc/views/razor) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/razor
```

## Usage

```ts
import { parser } from '@lezer-grammars/razor'

const tree = parser.parse('<p>@Model.Title</p>')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/razor'

const razor = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as razor } from '@lezer-grammars/razor'

const parsers = new Map([
  ['razor', razor],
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

- [Razor compiler](https://github.com/dotnet/razor) by the .NET Foundation and Contributors (MIT): the rules for `@` transitions, for markup inside code and for directives are ported from its parser.

## License

MIT
