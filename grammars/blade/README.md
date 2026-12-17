# @lezer-grammars/blade

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/blade)](https://www.npmjs.com/package/@lezer-grammars/blade)

A [Blade](https://laravel.com/docs/13.x/blade) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/blade
```

## Usage

```ts
import { parser } from '@lezer-grammars/blade'

const tree = parser.parse('{{ $title }}')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/blade'

const blade = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as blade } from '@lezer-grammars/blade'

const parsers = new Map([
  ['blade', blade],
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
