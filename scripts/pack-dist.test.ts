/**
 * @jest-environment node
 */
import { distName, packDist } from './lib/pack-dist.js'

const config = (fields: Record<string, unknown>) => JSON.stringify(fields)

describe('distName', () => {
  it('names the tarball for the server in ndexBaseUrl', () => {
    expect(distName(config({ ndexBaseUrl: 'dev1.ndexbio.org' }))).toBe('dev1.ndexbio.org_webapp.tar.gz')
  })

  it('fails when ndexBaseUrl is missing', () => {
    expect(() => distName(config({ urlBaseName: '' }))).toThrow('needs an ndexBaseUrl')
  })

  it('fails when ndexBaseUrl is empty', () => {
    expect(() => distName(config({ ndexBaseUrl: '' }))).toThrow('needs an ndexBaseUrl')
  })

  it('fails when ndexBaseUrl holds a path, which would put the tarball in another folder', () => {
    expect(() => distName(config({ ndexBaseUrl: 'https://dev1.ndexbio.org' }))).toThrow('must be a host name')
  })

  it('fails when the config is not JSON', () => {
    expect(() => distName('{ ndexBaseUrl: ')).toThrow('not valid JSON')
  })
})

describe('packDist', () => {
  it('packs the contents of out/ into the named tarball', () => {
    const calls: string[][] = []
    const tar = (args: string[]) => {
      calls.push(args)
      return true
    }

    const name = packDist({ readConfig: () => config({ ndexBaseUrl: 'dev1.ndexbio.org' }), tar })

    expect(name).toBe('dev1.ndexbio.org_webapp.tar.gz')
    expect(calls).toEqual([['czf', 'dev1.ndexbio.org_webapp.tar.gz', '-C', 'out', '.']])
  })

  it('runs no tar when the config names no tarball', () => {
    const calls: string[][] = []
    const tar = (args: string[]) => {
      calls.push(args)
      return true
    }

    expect(() => packDist({ readConfig: () => config({}), tar })).toThrow('needs an ndexBaseUrl')
    expect(calls).toEqual([])
  })

  it('fails when tar fails', () => {
    const tar = () => false

    expect(() => packDist({ readConfig: () => config({ ndexBaseUrl: 'dev1.ndexbio.org' }), tar })).toThrow(
      'tar could not pack out/ into dev1.ndexbio.org_webapp.tar.gz',
    )
  })
})
