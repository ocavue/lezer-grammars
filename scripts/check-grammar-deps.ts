// Fails when a grammar package lists a `@codemirror/*` package outside `devDependencies`.

import { readdirSync, readFileSync } from 'node:fs'

// Grammars that still depend on `@codemirror/*`. Remove a name when its dependency is gone.
const ALLOWLIST = new Set(['angular', 'jinja', 'less', 'sql', 'vue', 'wast'])

const FIELDS = ['dependencies', 'peerDependencies', 'optionalDependencies']

const errors: string[] = []

for (const name of readdirSync('grammars')) {
  let pkg: Record<string, Record<string, string> | undefined>
  try {
    pkg = JSON.parse(readFileSync(`grammars/${name}/package.json`, 'utf8')) as typeof pkg
  } catch {
    continue
  }
  const deps = FIELDS.flatMap((field) => {
    return Object.keys(pkg[field] ?? {})
      .filter((dep) => dep.startsWith('@codemirror/'))
      .map((dep) => `${field}.${dep}`)
  })
  if (ALLOWLIST.has(name)) {
    if (deps.length === 0) {
      errors.push(`grammars/${name}: no longer depends on @codemirror/*; remove it from ALLOWLIST`)
    }
  } else if (deps.length > 0) {
    errors.push(`grammars/${name}: must not depend on @codemirror/* (${deps.join(', ')})`)
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'))
  process.exit(1)
}
