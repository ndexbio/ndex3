/**
 * @jest-environment node
 */
import { spawnSync } from 'child_process'
import fs from 'fs'
import os from 'os'
import path from 'path'
import { createRepo, GIT_ENV, type GitRepo } from './test-utils/git-repo'

// Runs the real script, as a build does: its output is the version.
const SCRIPT = path.join(__dirname, 'build-version.js')

let root: string
let repo: GitRepo

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'build-version-'))
  repo = createRepo(root)
})

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true })
})

const run = (cwd: string, env: NodeJS.ProcessEnv = GIT_ENV) =>
  spawnSync(process.execPath, [SCRIPT], { cwd, env, encoding: 'utf8' })

describe('build-version', () => {
  it('prints the tag of a tagged commit', () => {
    repo.commit({ 'a.txt': 'a' })
    repo.git('tag', '-a', 'v3.0.3', '-m', 'Release 3.0.3')

    const result = run(repo.work)

    expect(result.status).toBe(0)
    expect(result.stdout.trim()).toBe('v3.0.3')
  })

  it('prints the short hash of an untagged commit', () => {
    repo.commit({ 'a.txt': 'a' })

    const result = run(repo.work)

    expect(result.status).toBe(0)
    expect(result.stdout.trim()).toBe(repo.git('rev-parse', '--short', 'HEAD'))
  })

  it('prints the short hash of a commit after a tagged one', () => {
    repo.commit({ 'a.txt': 'a' })
    repo.git('tag', '-a', 'v3.0.3', '-m', 'Release 3.0.3')
    const head = repo.commit({ 'b.txt': 'b' })

    const result = run(repo.work)

    expect(result.stdout.trim()).toBe(repo.git('rev-parse', '--short', head))
  })

  it('keeps the tag when the working copy has uncommitted changes', () => {
    repo.commit({ 'public/config.json': '{"ndexBaseUrl": "a.example.org"}' })
    repo.git('tag', '-a', 'v3.0.3', '-m', 'Release 3.0.3')
    fs.writeFileSync(path.join(repo.work, 'public/config.json'), '{"ndexBaseUrl": "b.example.org"}')

    const result = run(repo.work)

    expect(result.stdout.trim()).toBe('v3.0.3')
  })

  it('fails with a reason outside a git working copy', () => {
    const plain = fs.mkdtempSync(path.join(root, 'plain-'))

    // The ceiling stops git from finding a repository above the test's own root.
    const result = run(plain, { ...GIT_ENV, GIT_CEILING_DIRECTORIES: root })

    expect(result.status).toBe(1)
    expect(result.stderr).toContain('build NDEx3 from a git working copy')
  })
})
