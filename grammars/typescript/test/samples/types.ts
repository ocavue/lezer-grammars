enum Level {
  Low,
  High = 10,
}

declare const enum Flag {
  A = 1 << 0,
}

type Id = string | number
type Keys<T> = keyof T
type Partial2<T> = { [K in keyof T]?: T[K] }
type Unwrap<T> = T extends Promise<infer U> ? U : T
type Handler = (event: Event, ...rest: unknown[]) => void
type Route = `/${string}`

interface Shape<T extends object = {}> extends Base {
  readonly id: Id
  name?: string
  [key: string]: unknown
  area(scale: number): number
  new (id: Id): Shape<T>
}

abstract class Base {
  protected abstract kind: string
  static count = 0
  declare extra?: number
  public constructor(public readonly id: Id) {}
}

function assert(value: unknown): asserts value is string {}
function isLevel(value: unknown): value is Level {
  return typeof value === 'number'
}
function first<T, U extends T[] = T[]>(items: U): T | undefined {
  return items[0]
}

namespace Geometry {
  export const origin = { x: 0, y: 0 } as const
}

declare module 'shapes' {
  export function area(shape: Shape): number
}

const cast = <Level>level
const point = { x: 1 } satisfies Record<string, number>
const value = input as unknown as Level
const length = text!.length
let tuple: [a: string, b: number]
let fn: typeof first
import type { Parser } from './parser'
export type { Shape }
