# @lezer-grammars/bash

A [Bash](https://www.gnu.org/software/bash/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/bash
```

## Usage

```ts
import { parser } from '@lezer-grammars/bash'

const tree = parser.parse('echo "Hello, $USER"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/bash'

const bash = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
