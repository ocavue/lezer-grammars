# @lezer-grammars/shellsession

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/shellsession)](https://www.npmjs.com/package/@lezer-grammars/shellsession)

A grammar for shell session transcripts (prompts, commands, and their output) for [Lezer](https://lezer.codemirror.net/). Commands are parsed with [`@lezer-grammars/bash`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bash).

## Install

```sh
npm install @lezer-grammars/shellsession
```

## Usage

```ts
import { parser } from '@lezer-grammars/shellsession'

const tree = parser.parse('$ echo hello\nhello\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/shellsession'

const shellSession = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as shellSession } from '@lezer-grammars/shellsession'

const parsers = new Map([
  ['shellsession', shellSession],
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
