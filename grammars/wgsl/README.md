# @lezer-grammars/wgsl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/wgsl)](https://www.npmjs.com/package/@lezer-grammars/wgsl)

A [WGSL](https://www.w3.org/TR/WGSL/) (WebGPU Shading Language) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/wgsl
```

## Usage

```ts
import { parser } from '@lezer-grammars/wgsl'

const tree = parser.parse('const x: vec4<f32> = vec4f(1.0);')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/wgsl'

const wgsl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as wgsl } from '@lezer-grammars/wgsl'

const parsers = new Map([
  ['wgsl', wgsl],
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
