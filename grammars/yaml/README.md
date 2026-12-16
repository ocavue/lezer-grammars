# @lezer-grammars/yaml

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/yaml)](https://www.npmjs.com/package/@lezer-grammars/yaml)

A [YAML](https://yaml.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/yaml
```

## Usage

```ts
import { parser } from '@lezer-grammars/yaml'

const tree = parser.parse('port: 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/yaml'

const yaml = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as yaml } from '@lezer-grammars/yaml'

const parsers = new Map([
  ['yaml', yaml],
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

A re-export of [`@lezer/yaml`](https://www.npmjs.com/package/@lezer/yaml). MIT, © Marijn Haverbeke and others.

## License

MIT
