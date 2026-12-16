# @lezer-grammars/git-commit

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/git-commit)](https://www.npmjs.com/package/@lezer-grammars/git-commit)

A [Git commit message](https://git-scm.com/docs/git-commit#_discussion) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/git-commit
```

## Usage

```ts
import { parser } from '@lezer-grammars/git-commit'

const tree = parser.parse('feat: add a parser\n\nSigned-off-by: A U Thor <author@example.com>\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/git-commit'

const gitCommit = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as gitCommit } from '@lezer-grammars/git-commit'

const parsers = new Map([
  ['git-commit', gitCommit],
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
