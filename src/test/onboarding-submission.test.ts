import { describe, expect, it } from 'vitest'
import { buildOnboardingRow, onboardingSubmissionSchema } from '@/lib/onboarding-submission'

describe('onboarding spreadsheet rows', () => {
  it('accepts just the required contact details and fills the remaining SMS cells blank', () => {
    const submission = onboardingSubmissionSchema.parse({
      formType: 'sms',
      answers: { full_name: 'Zia', email: 'zia@example.com', sms_crm: 'HubSpot' },
    })

    const row = buildOnboardingRow(submission, '2026-12-20T09:00:00.000Z')

    expect(row).toHaveLength(26)
    expect(row[0]).toBe('2026-12-20T09:00:00.000Z')
    expect(row[1]).toBe('Zia')
    expect(row[3]).toBe('zia@example.com')
    expect(row[17]).toBe('HubSpot')
    expect(row[25]).toBe('')
  })

  it('maps cold email answers into the cold email columns', () => {
    const submission = onboardingSubmissionSchema.parse({
      formType: 'email',
      answers: { full_name: 'Zia', email: 'zia@example.com', em_tools: 'Smartlead' },
    })

    const row = buildOnboardingRow(submission, '2026-12-20T09:00:00.000Z')

    expect(row).toHaveLength(26)
    expect(row[18]).toBe('Smartlead')
    expect(row[25]).toBe('')
  })

  it('rejects unknown answer fields rather than sending them to the wrong column', () => {
    expect(() =>
      onboardingSubmissionSchema.parse({
        formType: 'sms',
        answers: { full_name: 'Zia', email: 'zia@example.com', em_tools: 'Wrong form' },
      }),
    ).toThrow()
  })
})