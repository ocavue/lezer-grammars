# lezer-grammars

A collection of [Lezer](https://lezer.codemirror.net/) grammars, with syntax highlighting.

## Usage

Install `lezer-grammars` to get every language, and import the ones you need:

```ts
import { parser } from 'lezer-grammars/ini'

const tree = parser.parse('port = 3306')
```

You can also install the package of a single language, such as `@lezer-grammars/ini`.

## Packages

| Package                                                                                            | Description    |
| -------------------------------------------------------------------------------------------------- | -------------- |
| [`lezer-grammars`](https://github.com/prosekit/lezer-grammars/tree/master/packages/lezer-grammars) | All languages. |
| [`@lezer-grammars/ini`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ini)       | INI files.     |

## Development

```bash
pnpm install
pnpm run gen
pnpm run test
```

`pnpm run gen` runs `lezer-grammars-generator` (from `packages/generator`) in each grammar package. It reads the one `src/*.grammar` file and writes `src/parser.gen.ts`.

Dependency versions live in the `catalog` of `pnpm-workspace.yaml`. Each `package.json` writes `"catalog:"` instead of a version, and `pnpm add` updates the catalog for you.

To add a new grammar, copy `grammars/ini`, rename the files and the package, and replace the grammar, highlighting, samples, snapshots, and README. Set the version to `0.0.1`. Then add an entry to `packages/lezer-grammars`, a row to the table above, and a changeset for the new package.

Each file in `grammars/*/test/samples/` is a test. Its parse result (syntax tree, highlighting, and error nodes) is written to `grammars/*/test/snapshots/<sample>.txt`. Expected results are never written by hand: review the snapshot diff instead. Create or update the snapshots with:

```bash
pnpm run test:update
```
