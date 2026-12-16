import type { ChangedRange } from '@lezer/common'

export function formatDuration(ms: number): string {
  if (ms < 0.1) {
    return '<0.1 ms'
  }
  return `${ms < 10 ? ms.toFixed(1) : Math.round(ms)} ms`
}

export function countLines(text: string, end: number): number {
  let lines = 1
  for (
    let index = text.indexOf('\n');
    index !== -1 && index < end;
    index = text.indexOf('\n', index + 1)
  ) {
    lines++
  }
  return lines
}

export function diff(before: string, after: string): ChangedRange {
  const max = Math.min(before.length, after.length)
  let start = 0
  while (start < max && before.charCodeAt(start) === after.charCodeAt(start)) {
    start++
  }
  let end = 0
  while (
    end < max - start &&
    before.charCodeAt(before.length - 1 - end) === after.charCodeAt(after.length - 1 - end)
  ) {
    end++
  }
  return { fromA: start, toA: before.length - end, fromB: start, toB: after.length - end }
}

export function getColumn(text: string, pos: number, tabSize: number): number {
  let column = 0
  for (let index = text.lastIndexOf('\n', pos - 1) + 1; index < pos; index++) {
    column = text[index] === '\t' ? (Math.floor(column / tabSize) + 1) * tabSize : column + 1
  }
  return column
}

export function renderLineNumbers(count: number): string {
  return Array.from({ length: count }, (_, index) => index + 1).join('\n')
}

export function describeErrors(count: number): string {
  return count === 0 ? 'No errors' : `${count} error${count === 1 ? '' : 's'}`
}
