# @lezer-grammars/solidity

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/solidity)](https://www.npmjs.com/package/@lezer-grammars/solidity)

A [Solidity](https://soliditylang.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/solidity
```

## Usage

```ts
import { parser } from '@lezer-grammars/solidity'

const tree = parser.parse('uint256 constant MAX = 2 ** 256 - 1;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/solidity'

const solidity = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as solidity } from '@lezer-grammars/solidity'

const parsers = new Map([
  ['solidity', solidity],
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
