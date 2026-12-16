# @lezer-grammars/hlsl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/hlsl)](https://www.npmjs.com/package/@lezer-grammars/hlsl)

An [HLSL](https://learn.microsoft.com/en-us/windows/win32/direct3dhlsl/dx-graphics-hlsl) (High-Level Shading Language) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/hlsl
```

## Usage

```ts
import { parser } from '@lezer-grammars/hlsl'

const tree = parser.parse('float4 color : SV_Target;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/hlsl'

const hlsl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as hlsl } from '@lezer-grammars/hlsl'

const parsers = new Map([
  ['hlsl', hlsl],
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
