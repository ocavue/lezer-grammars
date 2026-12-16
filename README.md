# lezer-grammars

A collection of [Lezer](https://lezer.codemirror.net/) grammars.

## Packages

| Package                                                                                        | Description                           |
| ---------------------------------------------------------------------------------------------- | ------------------------------------- |
| [`@lezer-grammars/ini`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/ini)   | INI files.                            |
| [`@lezer-grammars/json`](https://github.com/prosekit/lezer-grammars/tree/master/grammars/json) | JSON files. Re-exports `@lezer/json`. |

## Development

```bash
pnpm install
pnpm run gen
pnpm run test
```

`pnpm run gen` runs `lezer-grammars-generator` (from `packages/generator`) in each grammar package. It reads the one `src/*.grammar` file and writes `src/parser.gen.ts`.

Dependency versions live in the `catalog` of `pnpm-workspace.yaml`. Each `package.json` writes `"catalog:"` instead of a version, and `pnpm add` updates the catalog for you.

To add a new grammar, copy `grammars/ini`, rename the files and the package, and replace the grammar, highlighting, samples, and snapshots.

Each file in `packages/*/test/samples/` is a test. Its parse result (syntax tree, highlighting, and error nodes) is written to `packages/*/test/snapshots/<sample>.txt`. Expected results are never written by hand: review the snapshot diff instead. Create or update the snapshots with:

```bash
pnpm run test:update
```
