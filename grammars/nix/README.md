# @lezer-grammars/nix

A [Nix](https://nix.dev/manual/nix/latest/language/) language grammar for [Lezer](https://lezer.codemirror.net/).

## Install

```sh
npm install @lezer-grammars/nix
```

## Usage

```ts
import { parser } from '@lezer-grammars/nix'

const tree = parser.parse('{ pkgs ? import <nixpkgs> { } }: pkgs.hello')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/nix'

const nix = new LanguageSupport(LRLanguage.define({ parser }))
```

## License

MIT
