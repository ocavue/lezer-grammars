// List the most common words of a text.
import { useState, type ReactNode } from 'react'

const WORD = /[\p{L}']+/gu

type Entry = [word: string, count: number]

interface WordListProps {
  title?: string
  limit?: number
  children?: ReactNode
}

function countWords(text: string): Entry[] {
  const counts = new Map<string, number>()
  for (const [word] of text.toLowerCase().matchAll(WORD)) {
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  return [...counts].sort(([, a], [, b]) => b - a)
}

export function WordList({ title = 'Words', limit = 3, children }: WordListProps): ReactNode {
  const [text, setText] = useState<string>('')
  const words = countWords(text).slice(0, limit)
  return (
    <section className="words">
      <h2>{title}</h2>
      <textarea value={text} onChange={(event) => setText(event.target.value)} />
      {words.length === 0 ? (
        <p>No words yet.</p>
      ) : (
        <ol>
          {words.map(([word, count]) => (
            <li key={word}>
              {word}: <strong>{count}</strong>
            </li>
          ))}
        </ol>
      )}
      {children}
    </section>
  )
}
