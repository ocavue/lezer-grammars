# lezer-grammars

[![NPM version](https://img.shields.io/npm/v/lezer-grammars)](https://www.npmjs.com/package/lezer-grammars)

A collection of [Lezer](https://lezer.codemirror.net/) grammars. See the [list of languages](https://github.com/prosekit/lezer-grammars#packages).

## Install

```sh
npm install lezer-grammars
```

## Usage

```ts
import { parser } from 'lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from 'lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as ini } from 'lezer-grammars/ini'
import { parser as javascript } from 'lezer-grammars/javascript'

const parsers = new Map([
  ['ini', ini],
  ['javascript', javascript],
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
