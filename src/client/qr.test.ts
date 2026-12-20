import { describe, expect, it } from 'vitest'
import { qrSvg } from './qr'

describe('qrSvg', () => {
  it('renders a deterministic SVG that depends on the URL', async () => {
    const a = await qrSvg('https://sovahoot.gohub.cz/')
    expect(a).toMatch(/^<svg[\s\S]*<\/svg>\s*$/)
    expect(await qrSvg('https://sovahoot.gohub.cz/')).toBe(a)
    expect(await qrSvg('http://localhost:5180/')).not.toBe(a)
  })
})
