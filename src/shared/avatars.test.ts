import { describe, expect, it } from 'vitest'
import { CHARACTER_FIT, characterFit, CHARACTERS, characterParts, COLORS, COMPOSITES, DEFAULT_AVATAR, DEFAULT_PLACEMENT, decodeAvatar, encodeAvatar, HATS, hatPlacement, normalizeAvatar, randomAvatar, spinDelays } from './avatars'

describe('avatars', () => {
  it('normalises unknown parts to defaults and keeps valid ones', () => {
    expect(normalizeAvatar({ character: '🦊', hat: '👑', color: COLORS[2] })).toEqual({
      character: '🦊',
      hat: '👑',
      color: COLORS[2],
    })
    expect(normalizeAvatar({ character: '💩', hat: 'hat', color: 'red' })).toEqual(DEFAULT_AVATAR)
    // Retired options (octopus, rescue helmet, glasses) from older clients fall back cleanly.
    expect(normalizeAvatar({ character: '🐙', hat: '⛑️', glasses: '👓', color: COLORS[1] })).toEqual({ ...DEFAULT_AVATAR, color: COLORS[1] })
    expect(normalizeAvatar(null)).toEqual(DEFAULT_AVATAR)
    expect(normalizeAvatar('🦊')).toEqual(DEFAULT_AVATAR)
  })

  it('offers 6 distinct hats', () => {
    expect(HATS).toHaveLength(6)
    expect(new Set(HATS).size).toBe(6)
  })

  it('offers 25 distinct characters including the polar bear ZWJ sequence', () => {
    expect(CHARACTERS).toHaveLength(25)
    expect(new Set(CHARACTERS).size).toBe(25)
    expect(CHARACTERS).toContain('🐻‍❄️')
    expect(normalizeAvatar({ character: '🐻‍❄️', hat: null, color: COLORS[0] }).character).toBe('🐻‍❄️')
  })

  it('defines every composite character consistently', () => {
    const composites = CHARACTERS.filter((c) => c in COMPOSITES)
    expect(composites).toEqual(['🌍👀', '🎄👀'])
    for (const id of Object.keys(COMPOSITES)) {
      expect(CHARACTERS).toContain(id)
      const { base, overlay } = COMPOSITES[id]!
      expect(base + overlay.glyph).toBe(id)
      expect(Math.abs(overlay.x)).toBeLessThanOrEqual(0.3)
      expect(Math.abs(overlay.y)).toBeLessThanOrEqual(0.3)
      expect(overlay.s).toBeGreaterThanOrEqual(0.2)
      expect(overlay.s).toBeLessThanOrEqual(1)
      expect(Number.isFinite(overlay.r)).toBe(true)
    }
    expect(characterParts('🎄👀')).toEqual({ base: '🎄', overlay: COMPOSITES['🎄👀']!.overlay })
    expect(characterParts('🦊')).toEqual({ base: '🦊', overlay: null })
  })

  it('gives every character a sane size and offset', () => {
    for (const id of Object.keys(CHARACTER_FIT)) expect(CHARACTERS).toContain(id)
    for (const c of CHARACTERS) {
      const f = characterFit(c)
      expect(Math.abs(f.x)).toBeLessThanOrEqual(0.3)
      expect(Math.abs(f.y)).toBeLessThanOrEqual(0.3)
      expect(f.s).toBeGreaterThanOrEqual(0.5)
      expect(f.s).toBeLessThanOrEqual(1.6)
    }
    // The monkey is drawn bigger with or without a hat; untuned characters stay as they are.
    expect(characterFit('🐵').s).toBeGreaterThan(1)
    expect(characterFit('🦊')).toEqual({ x: 0, y: 0, s: 1 })
    expect(characterFit('💣')).toEqual({ x: 0, y: 0, s: 1 })
  })

  it('accepts composite characters and drops the retired plain globe', () => {
    expect(normalizeAvatar({ character: '🎄👀', hat: '🎩', color: COLORS[0] }).character).toBe('🎄👀')
    expect(normalizeAvatar({ character: '🌍', hat: null, color: COLORS[0] }).character).toBe(DEFAULT_AVATAR.character)
  })

  it('generates only valid random avatars', () => {
    for (let i = 0; i < 200; i++) {
      const a = randomAvatar()
      expect(CHARACTERS).toContain(a.character)
      expect(a.hat === null || (HATS as readonly string[]).includes(a.hat)).toBe(true)
      expect(COLORS).toContain(a.color)
    }
  })

  it('round-trips through encode/decode and survives garbage', () => {
    const a = { character: '🐼', hat: '🎓', color: COLORS[5]! }
    expect(decodeAvatar(encodeAvatar(a))).toEqual(a)
    expect(decodeAvatar('not json')).toEqual(DEFAULT_AVATAR)
    expect(decodeAvatar(null)).toEqual(DEFAULT_AVATAR)
    expect(decodeAvatar('{"character":"💣"}')).toEqual(DEFAULT_AVATAR)
  })

  it('offers 8 distinct colours, both the red and the green', () => {
    expect(COLORS).toHaveLength(8)
    expect(new Set(COLORS).size).toBe(8)
    expect(COLORS).toContain('#ef476f')
    expect(COLORS).toContain('#47ef58ff')
  })

  it('drops the retired salmon background colour', () => {
    expect(COLORS).not.toContain('#f78c6b')
    expect(normalizeAvatar({ character: '🦊', hat: null, color: '#f78c6b' }).color).toBe(DEFAULT_AVATAR.color)
  })

  it('gives every character/hat combination a sane hat placement', () => {
    const sane = (p: ReturnType<typeof hatPlacement>) => {
      expect(Math.abs(p.x)).toBeLessThanOrEqual(0.3)
      expect(p.y).toBeGreaterThanOrEqual(-0.4)
      expect(p.y).toBeLessThanOrEqual(0.5)
      expect(p.s).toBeGreaterThanOrEqual(0.4)
      expect(p.s).toBeLessThanOrEqual(1.5)
      expect(Number.isFinite(p.r)).toBe(true)
    }
    for (const c of CHARACTERS) for (const h of HATS) sane(hatPlacement(c, h))
    // Unknown character: still the hat's generic placement, never a crash.
    sane(hatPlacement('💣', '👑'))
    expect(hatPlacement('🦊', null)).toEqual(DEFAULT_PLACEMENT)
  })
})

describe('spinDelays', () => {
  it('slows down and finishes in under two seconds', () => {
    const d = spinDelays()
    expect(d.length).toBeGreaterThanOrEqual(8)
    for (let i = 1; i < d.length; i++) expect(d[i]!).toBeGreaterThanOrEqual(d[i - 1]!)
    expect(d.reduce((a, b) => a + b, 0)).toBeLessThanOrEqual(2000)
    expect(d[0]).toBeLessThanOrEqual(100)
  })
})
