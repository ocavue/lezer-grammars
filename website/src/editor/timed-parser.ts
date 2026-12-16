import { type Input, type PartialParse, Parser, type Tree, type TreeFragment } from '@lezer/common'

class TimedParser extends Parser {
  private readonly inner: Parser
  private readonly onTiming: (durationMs: number) => void

  constructor(inner: Parser, onTiming: (durationMs: number) => void) {
    super()
    this.inner = inner
    this.onTiming = onTiming
  }

  createParse(
    input: Input,
    fragments: readonly TreeFragment[],
    ranges: readonly { from: number; to: number }[],
  ): PartialParse {
    const innerParse = this.inner.createParse(input, fragments, ranges)
    const onTiming = this.onTiming
    let totalMs = 0

    return {
      get parsedPos(): number {
        return innerParse.parsedPos
      },
      get stoppedAt(): number | null {
        return innerParse.stoppedAt
      },
      stopAt(pos: number): void {
        innerParse.stopAt(pos)
      },
      advance(): Tree | null {
        const start = performance.now()
        const result = innerParse.advance()
        totalMs += performance.now() - start
        if (result) {
          onTiming(totalMs)
        }
        return result
      },
    }
  }
}

export function createTimedParser(parser: Parser, onTiming: (durationMs: number) => void): Parser {
  return new TimedParser(parser, onTiming)
}
