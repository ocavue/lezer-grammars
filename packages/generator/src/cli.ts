#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import { buildParserFile, GenError } from '@lezer/generator'

function main(): number {
  const { values } = parseArgs({ options: { terms: { type: 'boolean' } } })

  const grammars = readdirSync('src').filter((file) => file.endsWith('.grammar'))
  if (grammars.length !== 1) {
    console.error(`Expected one .grammar file in src/, found ${grammars.length}`)
    return 1
  }

  const fileName = path.join('src', grammars[0])
  let generated: { parser: string; terms: string }
  try {
    generated = buildParserFile(readFileSync(fileName, 'utf8'), { fileName, typeScript: true })
  } catch (error) {
    if (error instanceof GenError) {
      console.error(error.message)
      return 1
    }
    throw error
  }

  const parts = generated.parser.split('export const parser = ')
  if (parts.length !== 2) {
    console.error('Expected one `export const parser = ` in the generated parser')
    return 1
  }

  const outFile = path.join('src', 'parser.gen.ts')
  writeFileSync(outFile, parts.join('export const parser: LRParser = '))
  console.log(`Wrote ${outFile}`)

  if (values.terms) {
    const termsFile = path.join('src', 'parser.gen.terms.ts')
    writeFileSync(termsFile, generated.terms)
    console.log(`Wrote ${termsFile}`)
  }
  return 0
}

process.exitCode = main()
