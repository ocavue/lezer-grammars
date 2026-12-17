# @lezer-grammars/shaderlab

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/shaderlab)](https://www.npmjs.com/package/@lezer-grammars/shaderlab)

A [ShaderLab](https://docs.unity3d.com/6000.0/Documentation/Manual/SL-Reference.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/shaderlab
```

## Usage

```ts
import { parser } from '@lezer-grammars/shaderlab'

const tree = parser.parse('Shader "Example/Tint" { SubShader { Pass {} } }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/shaderlab'

const shaderlab = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as shaderlab } from '@lezer-grammars/shaderlab'

const parsers = new Map([
  ['shaderlab', shaderlab],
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
