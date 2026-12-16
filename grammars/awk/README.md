# @lezer-grammars/awk

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/awk)](https://www.npmjs.com/package/@lezer-grammars/awk)

An [AWK](https://www.gnu.org/software/gawk/manual/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/awk
```

## Usage

```ts
import { parser } from '@lezer-grammars/awk'

const tree = parser.parse('{ print $1 }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/awk'

const awk = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as awk } from '@lezer-grammars/awk'

const parsers = new Map([
  ['awk', awk],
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
