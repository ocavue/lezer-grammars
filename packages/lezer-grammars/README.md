# lezer-grammars

A collection of [Lezer](https://lezer.codemirror.net/) grammars. See the [list of languages](https://github.com/prosekit/lezer-grammars#packages).

## Install

```sh
npm install lezer-grammars
```

## Usage

```ts
import { parser } from 'lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from 'lezer-grammars/ini'

const ini = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
