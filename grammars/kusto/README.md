# @lezer-grammars/kusto

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/kusto)](https://www.npmjs.com/package/@lezer-grammars/kusto)

A [Kusto Query Language](https://learn.microsoft.com/en-us/kusto/query/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/kusto
```

## Usage

```ts
import { parser } from '@lezer-grammars/kusto'

const tree = parser.parse('print result = 2 + 3')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/kusto'

const kusto = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as kusto } from '@lezer-grammars/kusto'

const parsers = new Map([
  ['kusto', kusto],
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
