# @lezer-grammars/diff

A [unified diff](https://www.gnu.org/software/diffutils/manual/html_node/Detailed-Unified.html) grammar for [Lezer](https://lezer.codemirror.net/), including the extended headers of [Git](https://git-scm.com/docs/diff-format).

## Install

```sh
npm install @lezer-grammars/diff
```

## Usage

```ts
import { parser } from '@lezer-grammars/diff'

const tree = parser.parse('@@ -1 +1 @@\n-old\n+new\n')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/diff'

const diff = new LanguageSupport(LRLanguage.define({ parser }))
```

## Credits

- [tree-sitter-diff](https://github.com/tree-sitter-grammars/tree-sitter-diff) by Michael Davis (MIT): reference for the syntax tree.
- [Git](https://git-scm.com/) (`git apply --numstat`): used to check the parser.

## License

MIT
