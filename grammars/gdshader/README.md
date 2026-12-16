# @lezer-grammars/gdshader

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/gdshader)](https://www.npmjs.com/package/@lezer-grammars/gdshader)

A [Godot shading language](https://docs.godotengine.org/en/stable/tutorials/shaders/shader_reference/shading_language.html) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/gdshader
```

## Usage

```ts
import { parser } from '@lezer-grammars/gdshader'

const tree = parser.parse('shader_type spatial;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/gdshader'

const gdshader = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gdshader } from '@lezer-grammars/gdshader'

const parsers = new Map([
  ['gdshader', gdshader],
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

Adapted the expression, statement, preprocessor, and highlighting rules from [GLSL](https://github.com/prosekit/lezer-grammars/tree/master/grammars/glsl). MIT, © ocavue.

## License

MIT
