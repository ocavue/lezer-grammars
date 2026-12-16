// Declarations, classes, and modules
import { readFile } from 'node:fs/promises'
import * as path from 'node:path'

export class Counter extends EventTarget {
  #count = 0
  static create() {
    return new Counter()
  }
  get value() {
    return this.#count
  }
  increment(step = 1) {
    this.#count += step
    return this
  }
}

/** Reads a file and counts its lines. */
export async function countLines(file, { encoding = 'utf8' } = {}) {
  const text = await readFile(path.resolve(file), encoding)
  return text.split(/\r?\n/).length
}

const items = [1, 2, 3].map((n) => n ** 2)
const label = `total: ${items.reduce((a, b) => a + b, 0)}`
const user = { name: 'Ada', tags: ['a', 'b'], ...{ admin: true } }
const { name, tags: [first] } = user

for (const [i, item] of items.entries()) {
  if (item > 4 && i !== 0) continue
  else console.log(label, name, first, item ?? 0)
}

try {
  await Promise.all([countLines('a.txt'), countLines('b.txt')])
} catch (error) {
  throw new Error('failed', { cause: error })
} finally {
  user?.name?.toString()
}
