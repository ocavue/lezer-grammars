# @lezer-grammars/matlab

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/matlab)](https://www.npmjs.com/package/@lezer-grammars/matlab)

A [MATLAB](https://www.mathworks.com/products/matlab.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/matlab
```

## Usage

```ts
import { parser } from '@lezer-grammars/matlab'

const tree = parser.parse('x = [1 2; 3 4]')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/matlab'

const matlab = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as matlab } from '@lezer-grammars/matlab'

const parsers = new Map([
  ['matlab', matlab],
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
