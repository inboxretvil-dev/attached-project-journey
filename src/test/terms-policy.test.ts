import { describe, expect, it } from 'vitest'

import { refundProcessingTime } from '@/routes/terms'

describe('refund policy', () => {
  it('states the requested 1–1.5 year processing window', () => {
    expect(refundProcessingTime).toBe('1–1.5 years')
  })
})