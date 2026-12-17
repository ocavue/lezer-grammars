# @lezer-grammars/bsl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/bsl)](https://www.npmjs.com/package/@lezer-grammars/bsl)

A [1C:Enterprise script (BSL)](https://1c-dn.com/library/tutorials/1c_enterprise_developer_guide_8_3_27/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/bsl
```

## Usage

```ts
import { parser } from '@lezer-grammars/bsl'

const tree = parser.parse('Total = Price * Quantity;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/bsl'

const bsl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as bsl } from '@lezer-grammars/bsl'

const parsers = new Map([
  ['bsl', bsl],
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
