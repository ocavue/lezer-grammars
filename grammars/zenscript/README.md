# @lezer-grammars/zenscript

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/zenscript)](https://www.npmjs.com/package/@lezer-grammars/zenscript)

A [ZenScript](https://docs.blamejared.com/1.21.1/en/getting_started/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/zenscript
```

## Usage

```ts
import { parser } from '@lezer-grammars/zenscript'

const tree = parser.parse('val stone = <item:minecraft:stone>;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/zenscript'

const zenscript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as zenscript } from '@lezer-grammars/zenscript'

const parsers = new Map([
  ['zenscript', zenscript],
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
