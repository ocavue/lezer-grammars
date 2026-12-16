# @lezer-grammars/nginx

An [nginx](https://nginx.org/en/docs/) configuration grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nginx
```

## Usage

```ts
import { parser } from '@lezer-grammars/nginx'

const tree = parser.parse('worker_processes auto;')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nginx'

const nginx = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
