# @lezer-grammars/shellsession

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

## License

MIT
