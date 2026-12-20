import { buildOnboardingRow, type OnboardingSubmission } from './onboarding-submission'

const spreadsheetId = '11K10W0QZFfkdwMHQOhlo6rEk_ukGjaA402BdG9jtYKE'
const gatewayUrl = 'https://connector-gateway.lovable.dev/google_sheets/v4'

export async function appendOnboardingSubmission(submission: OnboardingSubmission): Promise<void> {
  const lovableApiKey = process.env['LOVABLE_API_KEY']
  const sheetsApiKey = process.env['GOOGLE_SHEETS_API_KEY']
  if (!lovableApiKey || !sheetsApiKey) {
    throw new Error('The Google Sheets connection is not configured for this app.')
  }

  const sheetName = submission.formType === 'sms' ? 'Cold SMS Onboarding' : 'Cold Email Onboarding'
  const row = buildOnboardingRow(submission, new Date().toISOString())
  const url = `${gatewayUrl}/spreadsheets/${spreadsheetId}/values/'${sheetName}'!A:Z:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${lovableApiKey}`,
      'X-Connection-Api-Key': sheetsApiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ values: [row] }),
  })

  if (!response.ok) {
    const errorBody = await response.text()
    console.error(`Google Sheets request failed [${response.status}]: ${errorBody}`)
    throw new Error('Google Sheets did not accept the onboarding submission.')
  }

  const result = (await response.json()) as { updates?: { updatedRows?: number } }
  if (result.updates?.updatedRows !== 1) {
    console.error('Google Sheets did not confirm exactly one onboarding row was added.')
    throw new Error('Google Sheets did not confirm the onboarding submission.')
  }
}