# @lezer-grammars/git-rebase

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/git-rebase)](https://www.npmjs.com/package/@lezer-grammars/git-rebase)

A [Git interactive rebase](https://git-scm.com/docs/git-rebase#_interactive_mode) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/git-rebase
```

## Usage

```ts
import { parser } from '@lezer-grammars/git-rebase'

const tree = parser.parse('pick c091bfa Add cache')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/git-rebase'

const gitRebase = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gitRebase } from '@lezer-grammars/git-rebase'

const parsers = new Map([
  ['git-rebase', gitRebase],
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
