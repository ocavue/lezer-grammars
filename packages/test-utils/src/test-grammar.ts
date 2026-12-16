import { readdirSync, readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import { fileURLToPath } from 'node:url'

import type { Parser } from '@lezer/common'

import { renderSnapshot } from './snapshot.ts'

const keepString = (value: unknown) => String(value)

export function testGrammar(parser: Parser, testDir: URL): void {
  const samplesDir = new URL('samples/', testDir)
  const snapshotsDir = new URL('snapshots/', testDir)
  const files = readdirSync(samplesDir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => entry.name)
    .sort()

  describe('samples', () => {
    for (const file of files) {
      it(file, (t) => {
        const input = readFileSync(new URL(file, samplesDir), 'utf8')
        const snapshot = fileURLToPath(new URL(`${file}.txt`, snapshotsDir))
        t.assert.fileSnapshot(renderSnapshot(parser.parse(input), input), snapshot, {
          serializers: [keepString],
        })
      })
    }
  })
}
