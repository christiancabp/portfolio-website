import { describe, expect, it } from 'vitest'
import { bentoSpans, coverPosition, splitProjects } from './projects'

describe('splitProjects', () => {
  it('treats a project with no featured value as featured', () => {
    const projects = [
      { title: 'A' },
      { title: 'B', featured: true },
      { title: 'C', featured: null },
    ]
    expect(splitProjects(projects)).toEqual({ featured: projects, experiments: [] })
  })

  it('moves only featured === false to the experiments, keeping order', () => {
    const [a, b, c, d] = [
      { title: 'A' },
      { title: 'B', featured: false },
      { title: 'C', featured: true },
      { title: 'D', featured: false },
    ]
    expect(splitProjects([a, b, c, d])).toEqual({ featured: [a, c], experiments: [b, d] })
  })

  it('tolerates missing content', () => {
    expect(splitProjects(null)).toEqual({ featured: [], experiments: [] })
  })
})

describe('bentoSpans', () => {
  it('pairs cards wide/narrow, then narrow/wide', () => {
    expect(bentoSpans(2)).toEqual([7, 5])
    expect(bentoSpans(4)).toEqual([7, 5, 5, 7])
  })

  it('gives the full-width row of an odd count to the first card, never the last', () => {
    expect(bentoSpans(1)).toEqual([12])
    expect(bentoSpans(3)).toEqual([12, 7, 5])
    expect(bentoSpans(5)).toEqual([12, 7, 5, 5, 7])
  })

  it('never makes a later card wider than the first', () => {
    for (let count = 1; count <= 9; count++) {
      const spans = bentoSpans(count)
      expect(spans).toHaveLength(count)
      expect(Math.max(...spans)).toBe(spans[0])
    }
  })

  it('returns no spans for no cards', () => {
    expect(bentoSpans(0)).toEqual([])
  })
})

describe('coverPosition', () => {
  it('leans left and stays at the top by default', () => {
    expect(coverPosition('/images/projects/novalife.png')).toBe('35% 0%')
    expect(coverPosition({ asset: { _ref: 'image-abc-2880x1800-png' } })).toBe('35% 0%')
    expect(coverPosition(undefined)).toBe('35% 0%')
  })

  it('follows the hotspot an editor set on the image', () => {
    expect(coverPosition({ hotspot: { x: 0.25, y: 0.5 } })).toBe('25% 50%')
  })
})
