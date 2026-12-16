import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { basename } from 'node:path'
import { describe, it } from 'node:test'

import { fileTests } from '@lezer/generator/test'

import { parser } from '../src/index.ts'

const caseDir = new URL('.', import.meta.url)

for (const file of readdirSync(caseDir)) {
  if (!file.endsWith('.txt')) continue
  const content = readFileSync(new URL(file, caseDir), 'utf8')
  describe(basename(file, '.txt'), () => {
    for (const testCase of fileTests(content, file)) {
      it(testCase.name, () => testCase.run(parser))
    }
  })
}

function getTokens(input: string): string[] {
  const tokens: string[] = []
  parser.parse(input).iterate({
    enter: (node) => {
      if (
        node.name === 'Key' ||
        node.name === 'SectionName' ||
        node.name === 'Value' ||
        node.name === 'Comment'
      ) {
        tokens.push(`${node.name}:${input.slice(node.from, node.to)}`)
      }
    },
  })
  return tokens
}

describe('token ranges', () => {
  it('trims whitespace around keys and values', () => {
    assert.deepEqual(getTokens('  user name  =  Alice Smith  '), [
      'Key:user name',
      'Value:Alice Smith',
    ])
  })

  it('trims whitespace inside a section header', () => {
    assert.deepEqual(getTokens('[  my section  ]'), ['SectionName:my section'])
  })

  it('excludes carriage returns', () => {
    assert.deepEqual(getTokens('; note\r\nkey = value\r\n'), [
      'Comment:; note',
      'Key:key',
      'Value:value',
    ])
  })
})
