# lezer-grammars

A collection of [Lezer](https://lezer.codemirror.net/) grammars, with syntax highlighting.

## Usage

Install the package of the language you need, such as `@lezer-grammars/javascript`:

```sh
npm install @lezer-grammars/javascript
```

Parse a string:

```ts
import { parser } from '@lezer-grammars/javascript'

const tree = parser.parse('const port = 3306')
```

With [CodeMirror 6](https://codemirror.net/):

```ts
import { LanguageSupport, LRLanguage } from '@codemirror/language'
import { parser } from '@lezer-grammars/javascript'

const javascript = new LanguageSupport(LRLanguage.define({ parser }))
```

With [ProseMirror](https://prosemirror.net/) + [prosemirror-highlight](https://github.com/ocavue/prosemirror-highlight):

```ts
import { classHighlighter } from '@lezer/highlight'
import { createHighlightPlugin } from 'prosemirror-highlight'
import { createParser } from 'prosemirror-highlight/lezer'

import { parser as javascript } from '@lezer-grammars/javascript'

const parsers = new Map([
  ['javascript', javascript],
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

To get every language from one package, install `lezer-grammars` and import from a subpath, such as `lezer-grammars/javascript`.

## Packages

- [`lezer-grammars`](https://github.com/prosekit/lezer-grammars/tree/master/packages/lezer-grammars)
- [`@lezer-grammars/abap`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/abap)
- [`@lezer-grammars/actionscript-3`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/actionscript-3)
- [`@lezer-grammars/ada`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ada)
- [`@lezer-grammars/ahk`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ahk)
- [`@lezer-grammars/angular`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/angular)
- [`@lezer-grammars/apache`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/apache)
- [`@lezer-grammars/apex`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/apex)
- [`@lezer-grammars/apl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/apl)
- [`@lezer-grammars/applescript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/applescript)
- [`@lezer-grammars/ara`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ara)
- [`@lezer-grammars/asciidoc`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/asciidoc)
- [`@lezer-grammars/asm`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/asm)
- [`@lezer-grammars/astro`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/astro)
- [`@lezer-grammars/awk`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/awk)
- [`@lezer-grammars/ballerina`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ballerina)
- [`@lezer-grammars/bash`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bash)
- [`@lezer-grammars/batch`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/batch)
- [`@lezer-grammars/beancount`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/beancount)
- [`@lezer-grammars/berry`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/berry)
- [`@lezer-grammars/bibtex`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bibtex)
- [`@lezer-grammars/bicep`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bicep)
- [`@lezer-grammars/bird2`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bird2)
- [`@lezer-grammars/blade`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/blade)
- [`@lezer-grammars/bsl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/bsl)
- [`@lezer-grammars/c3`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/c3)
- [`@lezer-grammars/cadence`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cadence)
- [`@lezer-grammars/cairo`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cairo)
- [`@lezer-grammars/chapel`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/chapel)
- [`@lezer-grammars/clarity`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/clarity)
- [`@lezer-grammars/clojure`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/clojure)
- [`@lezer-grammars/cmake`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cmake)
- [`@lezer-grammars/cobol`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cobol)
- [`@lezer-grammars/codeowners`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/codeowners)
- [`@lezer-grammars/codeql`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/codeql)
- [`@lezer-grammars/coffee`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/coffee)
- [`@lezer-grammars/common-lisp`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/common-lisp)
- [`@lezer-grammars/coq`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/coq)
- [`@lezer-grammars/cpp`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cpp)
- [`@lezer-grammars/crystal`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/crystal)
- [`@lezer-grammars/csharp`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/csharp)
- [`@lezer-grammars/css`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/css)
- [`@lezer-grammars/csv`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/csv)
- [`@lezer-grammars/cue`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cue)
- [`@lezer-grammars/cypher`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/cypher)
- [`@lezer-grammars/d`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/d)
- [`@lezer-grammars/dart`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/dart)
- [`@lezer-grammars/dax`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/dax)
- [`@lezer-grammars/diff`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/diff)
- [`@lezer-grammars/dockerfile`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/dockerfile)
- [`@lezer-grammars/dotenv`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/dotenv)
- [`@lezer-grammars/dream-maker`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/dream-maker)
- [`@lezer-grammars/edge`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/edge)
- [`@lezer-grammars/elixir`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/elixir)
- [`@lezer-grammars/elm`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/elm)
- [`@lezer-grammars/emacs-lisp`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/emacs-lisp)
- [`@lezer-grammars/erb`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/erb)
- [`@lezer-grammars/erlang`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/erlang)
- [`@lezer-grammars/fennel`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/fennel)
- [`@lezer-grammars/fish`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/fish)
- [`@lezer-grammars/fluent`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/fluent)
- [`@lezer-grammars/fortran`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/fortran)
- [`@lezer-grammars/fsharp`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/fsharp)
- [`@lezer-grammars/gdresource`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gdresource)
- [`@lezer-grammars/gdscript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gdscript)
- [`@lezer-grammars/gdshader`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gdshader)
- [`@lezer-grammars/genie`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/genie)
- [`@lezer-grammars/gherkin`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gherkin)
- [`@lezer-grammars/git-commit`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/git-commit)
- [`@lezer-grammars/git-rebase`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/git-rebase)
- [`@lezer-grammars/gitignore`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gitignore)
- [`@lezer-grammars/gleam`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gleam)
- [`@lezer-grammars/glimmer`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/glimmer)
- [`@lezer-grammars/glsl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/glsl)
- [`@lezer-grammars/gn`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gn)
- [`@lezer-grammars/gnuplot`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/gnuplot)
- [`@lezer-grammars/go`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/go)
- [`@lezer-grammars/graphql`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/graphql)
- [`@lezer-grammars/groovy`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/groovy)
- [`@lezer-grammars/hack`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hack)
- [`@lezer-grammars/haml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/haml)
- [`@lezer-grammars/handlebars`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/handlebars)
- [`@lezer-grammars/haskell`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/haskell)
- [`@lezer-grammars/haxe`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/haxe)
- [`@lezer-grammars/hcl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hcl)
- [`@lezer-grammars/hjson`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hjson)
- [`@lezer-grammars/hlsl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hlsl)
- [`@lezer-grammars/html`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/html)
- [`@lezer-grammars/http`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/http)
- [`@lezer-grammars/hurl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hurl)
- [`@lezer-grammars/hxml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hxml)
- [`@lezer-grammars/hy`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/hy)
- [`@lezer-grammars/imba`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/imba)
- [`@lezer-grammars/ini`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ini)
- [`@lezer-grammars/java`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/java)
- [`@lezer-grammars/javascript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/javascript)
- [`@lezer-grammars/jinja`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/jinja)
- [`@lezer-grammars/jison`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/jison)
- [`@lezer-grammars/json5`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/json5)
- [`@lezer-grammars/json`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/json)
- [`@lezer-grammars/jsonnet`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/jsonnet)
- [`@lezer-grammars/jssm`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/jssm)
- [`@lezer-grammars/julia`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/julia)
- [`@lezer-grammars/just`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/just)
- [`@lezer-grammars/kdl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/kdl)
- [`@lezer-grammars/kotlin`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/kotlin)
- [`@lezer-grammars/kusto`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/kusto)
- [`@lezer-grammars/latex`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/latex)
- [`@lezer-grammars/lean`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/lean)
- [`@lezer-grammars/less`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/less)
- [`@lezer-grammars/liquid`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/liquid)
- [`@lezer-grammars/llvm`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/llvm)
- [`@lezer-grammars/log`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/log)
- [`@lezer-grammars/logo`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/logo)
- [`@lezer-grammars/lua`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/lua)
- [`@lezer-grammars/luau`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/luau)
- [`@lezer-grammars/makefile`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/makefile)
- [`@lezer-grammars/markdown`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/markdown)
- [`@lezer-grammars/marko`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/marko)
- [`@lezer-grammars/matlab`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/matlab)
- [`@lezer-grammars/mdc`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/mdc)
- [`@lezer-grammars/mdx`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/mdx)
- [`@lezer-grammars/mermaid`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/mermaid)
- [`@lezer-grammars/mojo`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/mojo)
- [`@lezer-grammars/moonbit`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/moonbit)
- [`@lezer-grammars/move`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/move)
- [`@lezer-grammars/narrat`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/narrat)
- [`@lezer-grammars/nextflow`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nextflow)
- [`@lezer-grammars/nginx`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nginx)
- [`@lezer-grammars/nim`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nim)
- [`@lezer-grammars/nix`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nix)
- [`@lezer-grammars/nsis`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nsis)
- [`@lezer-grammars/nushell`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/nushell)
- [`@lezer-grammars/objective-c`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/objective-c)
- [`@lezer-grammars/ocaml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ocaml)
- [`@lezer-grammars/odin`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/odin)
- [`@lezer-grammars/openscad`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/openscad)
- [`@lezer-grammars/org`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/org)
- [`@lezer-grammars/pascal`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/pascal)
- [`@lezer-grammars/perl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/perl)
- [`@lezer-grammars/php`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/php)
- [`@lezer-grammars/pkl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/pkl)
- [`@lezer-grammars/po`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/po)
- [`@lezer-grammars/polar`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/polar)
- [`@lezer-grammars/postcss`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/postcss)
- [`@lezer-grammars/powerquery`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/powerquery)
- [`@lezer-grammars/powershell`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/powershell)
- [`@lezer-grammars/prisma`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/prisma)
- [`@lezer-grammars/prolog`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/prolog)
- [`@lezer-grammars/properties`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/properties)
- [`@lezer-grammars/protobuf`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/protobuf)
- [`@lezer-grammars/pug`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/pug)
- [`@lezer-grammars/puppet`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/puppet)
- [`@lezer-grammars/purescript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/purescript)
- [`@lezer-grammars/python`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/python)
- [`@lezer-grammars/qml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/qml)
- [`@lezer-grammars/qmldir`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/qmldir)
- [`@lezer-grammars/qss`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/qss)
- [`@lezer-grammars/r`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/r)
- [`@lezer-grammars/racket`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/racket)
- [`@lezer-grammars/raku`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/raku)
- [`@lezer-grammars/razor`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/razor)
- [`@lezer-grammars/rbs`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/rbs)
- [`@lezer-grammars/reg`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/reg)
- [`@lezer-grammars/regex`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/regex)
- [`@lezer-grammars/rel`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/rel)
- [`@lezer-grammars/ron`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ron)
- [`@lezer-grammars/rosmsg`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/rosmsg)
- [`@lezer-grammars/rst`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/rst)
- [`@lezer-grammars/ruby`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ruby)
- [`@lezer-grammars/rust`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/rust)
- [`@lezer-grammars/sas`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/sas)
- [`@lezer-grammars/sass`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/sass)
- [`@lezer-grammars/scala`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/scala)
- [`@lezer-grammars/scheme`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/scheme)
- [`@lezer-grammars/sdbl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/sdbl)
- [`@lezer-grammars/shaderlab`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/shaderlab)
- [`@lezer-grammars/shellsession`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/shellsession)
- [`@lezer-grammars/smalltalk`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/smalltalk)
- [`@lezer-grammars/smithy`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/smithy)
- [`@lezer-grammars/solidity`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/solidity)
- [`@lezer-grammars/soy`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/soy)
- [`@lezer-grammars/sparql`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/sparql)
- [`@lezer-grammars/splunk`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/splunk)
- [`@lezer-grammars/sql`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/sql)
- [`@lezer-grammars/ssh-config`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ssh-config)
- [`@lezer-grammars/stata`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/stata)
- [`@lezer-grammars/stylus`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/stylus)
- [`@lezer-grammars/surrealql`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/surrealql)
- [`@lezer-grammars/svelte`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/svelte)
- [`@lezer-grammars/swift`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/swift)
- [`@lezer-grammars/system-verilog`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/system-verilog)
- [`@lezer-grammars/talonscript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/talonscript)
- [`@lezer-grammars/tasl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/tasl)
- [`@lezer-grammars/tcl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/tcl)
- [`@lezer-grammars/templ`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/templ)
- [`@lezer-grammars/toml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/toml)
- [`@lezer-grammars/turtle`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/turtle)
- [`@lezer-grammars/twig`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/twig)
- [`@lezer-grammars/typespec`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/typespec)
- [`@lezer-grammars/typst`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/typst)
- [`@lezer-grammars/v`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/v)
- [`@lezer-grammars/vala`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vala)
- [`@lezer-grammars/vb`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vb)
- [`@lezer-grammars/vhdl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vhdl)
- [`@lezer-grammars/vim`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vim)
- [`@lezer-grammars/vue-vine`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vue-vine)
- [`@lezer-grammars/vue`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vue)
- [`@lezer-grammars/vyper`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/vyper)
- [`@lezer-grammars/wast`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wast)
- [`@lezer-grammars/wenyan`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wenyan)
- [`@lezer-grammars/wgsl`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wgsl)
- [`@lezer-grammars/wikitext`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wikitext)
- [`@lezer-grammars/wit`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wit)
- [`@lezer-grammars/wolfram`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/wolfram)
- [`@lezer-grammars/xml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/xml)
- [`@lezer-grammars/yaml`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/yaml)
- [`@lezer-grammars/zenscript`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/zenscript)
- [`@lezer-grammars/zig`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/zig)

## Development

- `pnpm run gen` generates the parsers from the `.grammar` files.
- `pnpm run build` builds the packages.
- `pnpm run test` runs the tests. `pnpm run test:update` also updates the snapshots.

Each language is a package in `grammars/`:

- `src/*.grammar` is the grammar.
- `test/samples/` holds the tests. Each file is one test. To add a test, add a file and run `pnpm run test:update`. Then check the new file in `test/snapshots/`.
- `test/samples/demo.<ext>` is the sample that the website shows. Without it, the website shows the largest sample that is not `errors.<ext>`.

## License

MIT
