// List the most common words of a text.
import { useState } from 'react'

const WORD = /[\p{L}']+/gu

function countWords(text) {
  const counts = new Map()
  for (const [word] of text.toLowerCase().matchAll(WORD)) {
    counts.set(word, (counts.get(word) ?? 0) + 1)
  }
  return [...counts].sort(([, a], [, b]) => b - a)
}

export function WordList({ title = 'Words', limit = 3, ...rest }) {
  const [text, setText] = useState('')
  const words = countWords(text).slice(0, limit)
  return (
    <section className="words" {...rest}>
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
    </section>
  )
}
