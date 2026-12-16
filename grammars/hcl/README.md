# @lezer-grammars/hcl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/hcl)](https://www.npmjs.com/package/@lezer-grammars/hcl)

An [HCL](https://github.com/hashicorp/hcl) (HashiCorp Configuration Language) native syntax grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/hcl
```

## Usage

```ts
import { parser } from '@lezer-grammars/hcl'

const tree = parser.parse('region = "us-east-1"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/hcl'

const hcl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as hcl } from '@lezer-grammars/hcl'

const parsers = new Map([
  ['hcl', hcl],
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
