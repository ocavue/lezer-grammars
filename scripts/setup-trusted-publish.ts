import { sleep } from '@ocavue/utils'
import { x } from 'tinyexec'
import * as v from 'valibot'

const REPO = 'ocavue/superlight'
const WORKFLOW_FILE = 'release.yml'

function run(command: string, ...args: string[]) {
  return x(command, args, { nodeOptions: { stdio: 'inherit' }, throwOnError: true })
}

function compareVersions(versionA: string, versionB: string): number {
  const partsA = versionA.split(/[.-]/)
  const partsB = versionB.split(/[.-]/)
  const length = Math.max(partsA.length, partsB.length)
  for (let i = 0; i < length; i++) {
    const partA = partsA[i] ?? ''
    const partB = partsB[i] ?? ''
    const numA = Number(partA)
    const numB = Number(partB)
    const isNumeric = Number.isFinite(numA) && Number.isFinite(numB)
    const diff = isNumeric ? numA - numB : partA.localeCompare(partB)
    if (diff !== 0) {
      return diff
    }
  }
  return 0
}

async function getPublicPackages() {
  const { stdout } = await x('pnpm', ['list', '-r', '--depth', '-1', '--json'], {
    throwOnError: true,
  })
  if (!stdout.trim()) {
    return []
  }

  const PackagesSchema = v.array(
    v.object({
      name: v.string(),
      version: v.string(),
      private: v.optional(v.boolean()),
    }),
  )
  return v
    .parse(PackagesSchema, JSON.parse(stdout))
    .filter((pkg) => !pkg.private)
    .sort((a, b) => compareVersions(a.version, b.version) || a.name.localeCompare(b.name))
}

async function ensureAuth(tool: 'pnpm' | 'npm'): Promise<void> {
  const { exitCode, stdout } = await x(tool, ['whoami'])
  if (exitCode === 0) {
    console.log(`Logged in to ${tool} as ${stdout.trim()}.`)
    return
  }
  console.log(`Not logged in to ${tool}. Starting \`${tool} login\`...`)
  await run(tool, 'login')
}

async function getTrustStatus(name: string) {
  let result = await x('npm', ['trust', 'list', name, '--json'])
  if (result.exitCode !== 0 && (result.stderr.includes('EOTP') || result.stdout.includes('EOTP'))) {
    console.log('2FA required. Complete browser auth to continue...')
    await x('npm', ['trust', 'list', name], { nodeOptions: { stdio: 'inherit' } })
    result = await x('npm', ['trust', 'list', name, '--json'])
  }
  const { exitCode, stdout, stderr } = result
  if (exitCode !== 0) {
    if (stderr.includes('E404') || stdout.includes('E404')) {
      return 'not-found'
    }
    throw new Error(stderr || stdout || `npm trust list failed for ${name}`)
  }

  const trimmed = stdout.trim()
  if (!trimmed) {
    return 'untrusted'
  }

  const TrustConfigSchema = v.object({
    type: v.optional(v.string()),
    repository: v.optional(v.string()),
    file: v.optional(v.string()),
    permissions: v.optional(v.array(v.string())),
  })
  const isTrusted = trimmed
    .split(/\n\s*\n/)
    .map((block) => v.parse(TrustConfigSchema, JSON.parse(block)))
    .some((c) => {
      return (
        c.type === 'github' &&
        c.repository === REPO &&
        c.file === WORKFLOW_FILE &&
        (c.permissions?.includes('createPackage') ?? true)
      )
    })
  return isTrusted ? 'trusted' : 'untrusted'
}

async function publishPackage(name: string): Promise<void> {
  await run('pnpm', '--filter', name, 'publish', '--access', 'public', '--no-git-checks')
}

async function addTrustedPublisher(name: string): Promise<void> {
  await run(
    'npm',
    'trust',
    'github',
    name,
    '--file',
    WORKFLOW_FILE,
    '--repo',
    REPO,
    '--allow-publish',
    '--yes',
  )
}

async function main(): Promise<void> {
  const packages = await getPublicPackages()
  console.log(`Found ${packages.length} public packages.`)

  await ensureAuth('pnpm')
  await ensureAuth('npm')

  for (const [i, pkg] of packages.entries()) {
    await sleep(100)
    const status = await getTrustStatus(pkg.name)
    console.log(`[${i + 1}/${packages.length}] ${pkg.name}@${pkg.version}: ${status}`)

    if (status === 'trusted') {
      continue
    }

    if (status === 'not-found') {
      await publishPackage(pkg.name)
      await sleep(1000)
    }

    await addTrustedPublisher(pkg.name)
  }

  console.log('Done.')
}

await main()
