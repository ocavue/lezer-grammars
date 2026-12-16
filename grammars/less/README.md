# @lezer-grammars/less

A [Less](https://lesscss.org/) grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/less
```

## Usage

```ts
import { parser } from '@lezer-grammars/less'

const tree = parser.parse('@color: #4d926f;\n.box { color: @color; }')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/less'

const less = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

This package only re-exports the parser of the official [`@codemirror/lang-less`](https://www.npmjs.com/package/@codemirror/lang-less) (MIT), written by its authors.

## License

MIT
