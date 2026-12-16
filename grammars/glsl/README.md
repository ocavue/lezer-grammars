# @lezer-grammars/glsl

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/glsl)](https://www.npmjs.com/package/@lezer-grammars/glsl)

A [GLSL](https://registry.khronos.org/OpenGL/specs/gl/GLSLangSpec.4.60.html) (OpenGL Shading Language) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/glsl
```

## Usage

```ts
import { parser } from '@lezer-grammars/glsl'

const tree = parser.parse('uniform vec4 color;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/glsl'

const glsl = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as glsl } from '@lezer-grammars/glsl'

const parsers = new Map([
  ['glsl', glsl],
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
