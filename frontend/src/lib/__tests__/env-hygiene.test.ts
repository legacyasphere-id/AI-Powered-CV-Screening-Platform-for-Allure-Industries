import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const currentDir = path.dirname(fileURLToPath(import.meta.url))
const frontendDir = path.resolve(currentDir, '../../..')
const repoRoot = path.resolve(frontendDir, '..')

function parseEnvKeys(content: string): Record<string, string> {
  const result: Record<string, string> = {}
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const eqIndex = line.indexOf('=')
    if (eqIndex === -1) continue
    const key = line.slice(0, eqIndex).trim()
    const value = line.slice(eqIndex + 1).trim()
    result[key] = value
  }
  return result
}

function isIgnoredByGit(relPathFromRoot: string): boolean {
  try {
    execFileSync('git', ['check-ignore', '-q', relPathFromRoot], {
      cwd: repoRoot,
      stdio: 'ignore',
    })
    return true
  } catch {
    return false
  }
}

describe('Environment and Git secret hygiene', () => {
  it('does not track any .env secret files in git', () => {
    const trackedOutput = execFileSync('git', ['ls-files'], {
      cwd: repoRoot,
      encoding: 'utf8',
    })
    const trackedFiles = trackedOutput
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean)

    const trackedSecretEnvFiles = trackedFiles.filter((filePath) => {
      const base = path.posix.basename(filePath)
      if (base === '.env.example') return false
      return base === '.env' || base.startsWith('.env.')
    })

    expect(trackedSecretEnvFiles).toEqual([])
  })

  it('ignores .env and .env.* at root and frontend while keeping .env.example trackable', () => {
    const mustIgnore = [
      '.env',
      '.env.local',
      '.env.production',
      'frontend/.env',
      'frontend/.env.local',
      'frontend/.env.production',
    ]

    for (const target of mustIgnore) {
      expect(isIgnoredByGit(target), `${target} should be ignored by git`).toBe(true)
    }

    expect(isIgnoredByGit('.env.example'), '.env.example should remain trackable').toBe(false)
    expect(
      isIgnoredByGit('frontend/.env.example'),
      'frontend/.env.example should remain trackable'
    ).toBe(false)
  })

  it('documents required frontend variables safely in frontend/.env.example', () => {
    const envExamplePath = path.join(frontendDir, '.env.example')
    expect(existsSync(envExamplePath)).toBe(true)

    const content = readFileSync(envExamplePath, 'utf8')
    expect(/[\u2013\u2014]/.test(content)).toBe(false)

    const parsed = parseEnvKeys(content)
    expect(parsed.VITE_SUPABASE_URL).toBe('https://your-project.supabase.co')
    expect(parsed.VITE_SUPABASE_ANON_KEY).toBe('your-anon-key-here')
    expect(parsed.VITE_DEMO_MODE).toBe('true')
    expect(parsed.VITE_SUPABASE_ANON_KEY.startsWith('eyJ')).toBe(false)
  })
})
