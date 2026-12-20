import { z } from 'zod'

export const commonOnboardingFields = [
  'full_name',
  'company',
  'email',
  'phone',
  'website',
  'niches',
  'offer',
  'usp',
  'avg_deal',
  'icp_industry',
  'icp_size',
  'icp_geo',
  'icp_decision',
] as const

export const smsOnboardingFields = [
  'sms_list',
  'sms_list_size',
  'sms_number',
  'sms_crm',
  'sms_a2p',
  'sms_hours',
  'sms_cta',
  'sms_booking',
  'sms_tone',
  'sms_avoid',
  'sms_goal',
  'notes',
] as const

export const emailOnboardingFields = [
  'em_domains',
  'em_domain_ideas',
  'em_sender',
  'em_list',
  'em_tools',
  'em_case',
  'em_cta',
  'em_booking',
  'em_reply',
  'em_avoid',
  'em_goal',
  'notes',
] as const

const shortAnswer = () => z.string().max(500).default('')
const longAnswer = () => z.string().max(3000).default('')

const commonAnswersSchema = z
  .object({
    full_name: z.string().trim().min(1).max(500),
    company: shortAnswer(),
    email: z.string().trim().email().max(500),
    phone: shortAnswer(),
    website: shortAnswer(),
    niches: longAnswer(),
    offer: longAnswer(),
    usp: longAnswer(),
    avg_deal: shortAnswer(),
    icp_industry: shortAnswer(),
    icp_size: shortAnswer(),
    icp_geo: shortAnswer(),
    icp_decision: shortAnswer(),
  })
  .strict()

const smsAnswersSchema = commonAnswersSchema
  .extend({
    sms_list: shortAnswer(),
    sms_list_size: shortAnswer(),
    sms_number: shortAnswer(),
    sms_crm: shortAnswer(),
    sms_a2p: shortAnswer(),
    sms_hours: shortAnswer(),
    sms_cta: shortAnswer(),
    sms_booking: shortAnswer(),
    sms_tone: longAnswer(),
    sms_avoid: longAnswer(),
    sms_goal: shortAnswer(),
    notes: longAnswer(),
  })
  .strict()

const emailAnswersSchema = commonAnswersSchema
  .extend({
    em_domains: shortAnswer(),
    em_domain_ideas: longAnswer(),
    em_sender: shortAnswer(),
    em_list: shortAnswer(),
    em_tools: shortAnswer(),
    em_case: longAnswer(),
    em_cta: shortAnswer(),
    em_booking: shortAnswer(),
    em_reply: shortAnswer(),
    em_avoid: longAnswer(),
    em_goal: shortAnswer(),
    notes: longAnswer(),
  })
  .strict()

export const onboardingSubmissionSchema = z.discriminatedUnion('formType', [
  z.object({ formType: z.literal('sms'), answers: smsAnswersSchema }).strict(),
  z.object({ formType: z.literal('email'), answers: emailAnswersSchema }).strict(),
])

export type OnboardingKind = 'sms' | 'email'
export type OnboardingSubmission = z.output<typeof onboardingSubmissionSchema>

const fieldsByKind = {
  sms: smsOnboardingFields,
  email: emailOnboardingFields,
} as const

export function buildOnboardingRow(submission: OnboardingSubmission, submittedAt: string): string[] {
  const answers = submission.answers as Record<string, unknown>
  const fields = [...commonOnboardingFields, ...fieldsByKind[submission.formType]]

  return [
    submittedAt,
    ...fields.map((field) => {
      const value = answers[field]
      return typeof value === 'string' ? value : ''
    }),
  ]
}