import type { Parser } from '@lezer/common'
import { describe, expect, it } from 'vitest'

import { renderSnapshot } from './snapshot.ts'

export function testGrammar(parser: Parser, samples: Record<string, string>): void {
  describe('samples', () => {
    for (const [path, input] of Object.entries(samples)) {
      const file = path.slice(path.lastIndexOf('/') + 1)
      it(file, async () => {
        const snapshot = renderSnapshot(parser.parse(input), input)
        await expect(snapshot).toMatchFileSnapshot(`./snapshots/${file}.txt`)
      })
    }
  })
}
