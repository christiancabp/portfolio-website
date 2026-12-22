import { describe, expect, it } from 'vitest'
import { ROLES } from './roles'

describe('ROLES', () => {
  it('is the agreed list, in order', () => {
    expect(ROLES).toEqual(['developer', 'engineer', 'student', 'dad', 'AI enthusiast'])
  })

  it('no longer pitches a freelancer, an entrepreneur or a future millionaire', () => {
    const words = ROLES.join(' ').toLowerCase()
    for (const removed of ['freelancer', 'entrepreneur', 'millionaire']) {
      expect(words).not.toContain(removed)
    }
  })
})
