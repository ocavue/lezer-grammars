# @lezer-grammars/bash

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/bash)](https://www.npmjs.com/package/@lezer-grammars/bash)

A [Bash](https://www.gnu.org/software/bash/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/bash
```

## Usage

```ts
import { parser } from '@lezer-grammars/bash'

const tree = parser.parse('echo "Hello, $USER"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/bash'

const bash = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as bash } from '@lezer-grammars/bash'

const parsers = new Map([
  ['bash', bash],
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
