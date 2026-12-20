import { createServerFn } from '@tanstack/react-start'
import { appendOnboardingSubmission } from './onboarding.server'
import { onboardingSubmissionSchema } from './onboarding-submission'

export const submitOnboarding = createServerFn({ method: 'POST' })
  .inputValidator((input) => onboardingSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    try {
      await appendOnboardingSubmission(data)
      return { success: true }
    } catch (error) {
      console.error('Unable to save onboarding submission.', error)
      return { success: false }
    }
  })