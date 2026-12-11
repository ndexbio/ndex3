/**
 * @jest-environment node
 */
import { buildVersion } from './lib/build-version.js'

type GitAnswer = { ok: boolean; out: string }

/** A stand-in for git: answers `describe` and `rev-parse`, and records each call. */
const fakeGit = (answers: { describe: GitAnswer; revParse: GitAnswer }) => {
  const calls: string[][] = []
  const git = (args: string[]): GitAnswer => {
    calls.push(args)
    if (args[0] === 'describe') return answers.describe
    if (args[0] === 'rev-parse') return answers.revParse
    return { ok: false, out: '' }
  }
  return { git, calls }
}

const NO_TAG: GitAnswer = { ok: false, out: '' }
const HASH: GitAnswer = { ok: true, out: '3f2a9c1' }

describe('buildVersion', () => {
  it('is the tag of a tagged commit', () => {
    const { git } = fakeGit({ describe: { ok: true, out: 'v3.0.3' }, revParse: HASH })

    expect(buildVersion(git)).toBe('v3.0.3')
  })

  it('asks git for a tag on the checked-out commit only', () => {
    const { git, calls } = fakeGit({ describe: { ok: true, out: 'v3.0.3' }, revParse: HASH })

    buildVersion(git)

    expect(calls[0]).toEqual(['describe', '--tags', '--exact-match', 'HEAD'])
  })

  it('is the short hash of an untagged commit', () => {
    const { git, calls } = fakeGit({ describe: NO_TAG, revParse: HASH })

    expect(buildVersion(git)).toBe('3f2a9c1')
    expect(calls[1]).toEqual(['rev-parse', '--short', 'HEAD'])
  })

  it('is the short hash when git prints an empty tag', () => {
    const { git } = fakeGit({ describe: { ok: true, out: '' }, revParse: HASH })

    expect(buildVersion(git)).toBe('3f2a9c1')
  })

  it('fails with a reason when git reports neither, as outside a git clone', () => {
    const { git } = fakeGit({ describe: NO_TAG, revParse: { ok: false, out: '' } })

    expect(() => buildVersion(git)).toThrow('build NDEx3 from a git clone')
  })
})
