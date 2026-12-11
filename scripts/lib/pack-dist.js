/**
 * Packs the expanded distro in ./out as `<ndexBaseUrl>_webapp.tar.gz`, named
 * for the server public/config.json targets. scripts/pack-dist.js runs it for
 * `make dist`. Node built-ins only.
 */

import { spawnSync } from 'child_process'

/**
 * The tarball's file name, from the text of public/config.json.
 *
 * @param {string} configText the contents of public/config.json
 * @returns {string} `<ndexBaseUrl>_webapp.tar.gz`
 * @throws {Error} when the text is not JSON, or `ndexBaseUrl` is missing, empty or holds a `/`
 */
export const distName = (configText) => {
  let config
  try {
    config = JSON.parse(configText)
  } catch (error) {
    throw new Error(`public/config.json is not valid JSON: ${error.message}`)
  }
  const host = config?.ndexBaseUrl
  if (typeof host !== 'string' || host === '') {
    throw new Error('public/config.json needs an ndexBaseUrl to name the tarball')
  }
  if (host.includes('/')) {
    throw new Error(`ndexBaseUrl must be a host name such as dev1.ndexbio.org to name the tarball, got ${host}`)
  }
  return `${host}_webapp.tar.gz`
}

/**
 * Runs tar with the given arguments in the current directory.
 *
 * @param {string[]} args the tar arguments
 * @returns {boolean} whether tar succeeded
 */
export const runTar = (args) => {
  const result = spawnSync('tar', args, { stdio: 'inherit' })
  return !result.error && result.status === 0
}

/**
 * Packs ./out into the tarball the config names.
 *
 * @param {{ readConfig: () => string, tar: (args: string[]) => boolean }} io
 *   reads public/config.json, and runs tar
 * @returns {string} the tarball's file name
 * @throws {Error} when the config names no tarball, or tar fails
 */
export const packDist = ({ readConfig, tar }) => {
  const name = distName(readConfig())
  if (!tar(['czf', name, '-C', 'out', '.'])) {
    throw new Error(`tar could not pack out/ into ${name}`)
  }
  return name
}
