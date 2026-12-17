# @lezer-grammars/sas

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/sas)](https://www.npmjs.com/package/@lezer-grammars/sas)

A [SAS](https://support.sas.com/documentation/cdl/en/lestmtsref/63323/HTML/default/viewer.htm) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/sas
```

## Usage

```ts
import { parser } from '@lezer-grammars/sas'

const tree = parser.parse('data work.demo; x=1; run;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/sas'

const sas = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sas } from '@lezer-grammars/sas'

const parsers = new Map([
  ['sas', sas],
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
