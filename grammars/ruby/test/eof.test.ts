import { describe, expect, it } from 'vitest'

import { parser } from '../src/index.ts'

describe('input that ends after a backslash', () => {
  it.each(["'\\", "x = 'ab\\", '%w(a\\', '%q(\\'])('parses %j', (text) => {
    expect(() => parser.parse(text)).not.toThrow()
  })
})
