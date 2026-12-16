# @lezer-grammars/ssh-config

[![NPM version](https://img.shields.io/npm/v/@lezer-grammars/ssh-config)](https://www.npmjs.com/package/@lezer-grammars/ssh-config)

An [OpenSSH config](https://man.openbsd.org/ssh_config) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/ssh-config
```

## Usage

```ts
import { parser } from '@lezer-grammars/ssh-config'

const tree = parser.parse('Host example\n  User git')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/ssh-config'

const sshConfig = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as sshConfig } from '@lezer-grammars/ssh-config'

const parsers = new Map([
  ['ssh-config', sshConfig],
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
