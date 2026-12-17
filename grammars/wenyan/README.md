# @lezer-grammars/wenyan

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/wenyan)](https://www.npmjs.com/package/@lezer-grammars/wenyan)

A [Wenyan](https://wy-lang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wenyan
```

## Usage

```ts
import { parser } from '@lezer-grammars/wenyan'

const tree = parser.parse('有數三。書之。')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wenyan'

const wenyan = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as wenyan } from '@lezer-grammars/wenyan'

const parsers = new Map([
  ['wenyan', wenyan],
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

Adapted keyword and numeral sets from [Wenyan](https://github.com/wenyan-lang/wenyan) by Lingdong Huang (MIT).

## License

MIT
