/**
 * Prints the version a build of NDEx3 shows in its footer:
 *
 *   node scripts/build-version.js
 *
 * `npm run build` and `npm run dev` put the output in NEXT_PUBLIC_BUILD_VERSION,
 * and Next inlines it into the bundle. The scripts set it in the environment
 * because src/lib/contexts/ConfigContext.tsx imports next.config.ts into the
 * browser bundle, where git is out of reach. The rules are in
 * scripts/lib/build-version.js.
 */

import { buildVersion, runGit } from './lib/build-version.js'

try {
  console.log(buildVersion(runGit))
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
