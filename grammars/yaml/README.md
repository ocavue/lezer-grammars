# @lezer-grammars/yaml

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

## Credits

This package only re-exports the parser of the official [`@lezer/yaml`](https://www.npmjs.com/package/@lezer/yaml) (MIT), written by its authors.

## License

MIT
