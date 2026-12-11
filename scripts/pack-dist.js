/**
 * Packs ./out as `<ndexBaseUrl>_webapp.tar.gz` for `make dist`:
 *
 *   node scripts/pack-dist.js
 *
 * Run it from the repository root after a build. The rules are in
 * scripts/lib/pack-dist.js.
 */

import fs from 'fs'
import { packDist, runTar } from './lib/pack-dist.js'

try {
  const name = packDist({ readConfig: () => fs.readFileSync('public/config.json', 'utf8'), tar: runTar })
  console.log(`Packed out/ into ${name}`)
} catch (error) {
  console.error(error.message)
  process.exit(1)
}
