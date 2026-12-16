# @lezer-grammars/hcl

An [HCL](https://github.com/hashicorp/hcl) (HashiCorp Configuration Language) native syntax grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/hcl
```

## Usage

```ts
import { parser } from '@lezer-grammars/hcl'

const tree = parser.parse('region = "us-east-1"')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/hcl'

const hcl = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
