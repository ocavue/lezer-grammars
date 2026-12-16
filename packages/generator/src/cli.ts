#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import { buildParserFile, GenError } from '@lezer/generator'

function main(): number {
  const grammars = readdirSync('src').filter((file) => file.endsWith('.grammar'))
  if (grammars.length !== 1) {
    console.error(`Expected one .grammar file in src/, found ${grammars.length}`)
    return 1
  }

  const fileName = path.join('src', grammars[0])
  let parser: string
  try {
    parser = buildParserFile(readFileSync(fileName, 'utf8'), { fileName, typeScript: true }).parser
  } catch (error) {
    if (error instanceof GenError) {
      console.error(error.message)
      return 1
    }
    throw error
  }

  const outFile = path.join('src', 'parser.gen.ts')
  writeFileSync(outFile, parser)
  console.log(`Wrote ${outFile}`)
  return 0
}

process.exitCode = main()
