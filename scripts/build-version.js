/**
 * The version a build of NDEx3 shows in its footer, read from git:
 *
 *   - the tag on the checked-out commit, such as `v3.0.3`, when it has one;
 *   - the commit's short hash, such as `3f2a9c1`, otherwise.
 *
 * Uncommitted changes leave the version as it is. A deployer edits
 * public/config.json for each server before building, so a dirty mark would
 * appear on every deployed build and tell the reader nothing.
 *
 * Run on its own, the script prints the version:
 *
 *   node scripts/build-version.js
 *
 * `npm run build` and `npm run dev` put that output in NEXT_PUBLIC_BUILD_VERSION,
 * and Next inlines it into the bundle. The scripts set it in the environment
 * because src/lib/contexts/ConfigContext.tsx imports next.config.ts into the
 * browser bundle, where git is out of reach.
 *
 * git runs in the current directory's repository. Node built-ins only.
 */

import { spawnSync } from 'child_process'
import { fileURLToPath } from 'url'

/**
 * Runs one git command in the current directory.
 *
 * @param {string[]} args the git arguments
 * @returns {{ ok: boolean, out: string }} whether it succeeded, and its trimmed stdout
 */
export const runGit = (args) => {
  const result = spawnSync('git', args, { encoding: 'utf8' })
  return { ok: !result.error && result.status === 0, out: (result.stdout ?? '').trim() }
}

/**
 * The version of the checked-out commit: its tag, or else its short hash.
 *
 * @param {(args: string[]) => { ok: boolean, out: string }} git runs one git command
 * @returns {string} the version
 * @throws {Error} when git reports neither, as outside a git working copy
 */
export const buildVersion = (git = runGit) => {
  const tag = git(['describe', '--tags', '--exact-match', 'HEAD'])
  if (tag.ok && tag.out !== '') return tag.out

  const hash = git(['rev-parse', '--short', 'HEAD'])
  if (hash.ok && hash.out !== '') return hash.out

  throw new Error('cannot read the build version from git; build NDEx3 from a git working copy')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log(buildVersion())
  } catch (error) {
    console.error(error.message)
    process.exit(1)
  }
}
