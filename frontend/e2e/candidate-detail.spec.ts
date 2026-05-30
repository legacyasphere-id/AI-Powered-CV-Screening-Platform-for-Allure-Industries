import { test, expect } from '@playwright/test'

const BAYU_ID = 'c1000000-0000-0000-0000-000000000001'
const DANI_ID = 'c5000000-0000-0000-0000-000000000005'

test.describe('Candidate Detail Page', () => {
  test('navigates to Bayu detail from dashboard', async ({ page }) => {
    await page.goto('/')
    await page.waitForSelector('text=Bayu')
    await page.getByRole('link', { name: /View/ }).first().click()
    await expect(page).toHaveURL(`/candidate/${BAYU_ID}`)
    await expect(page.getByText('Bayu')).toBeVisible()
  })

  test('Bayu detail shows all score sections', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.waitForSelector('text=Score Breakdown', { timeout: 5_000 })

    await expect(page.getByText('Score Breakdown')).toBeVisible()
    await expect(page.getByText('Skill Match')).toBeVisible()
    await expect(page.getByText('Experience')).toBeVisible()
    await expect(page.getByText('Education')).toBeVisible()
    await expect(page.getByText('Bonus Skills')).toBeVisible()
  })

  test('Bayu detail shows strengths', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.waitForSelector('text=Top Strengths', { timeout: 5_000 })
    await expect(page.getByText('Top Strengths')).toBeVisible()
  })

  test('Bayu detail shows matched skills', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.waitForSelector('text=Required Skills Matched', { timeout: 5_000 })
    await expect(page.getByText(/Required Skills Matched/i)).toBeVisible()
    // Bayu has AutoCAD — should appear as matched
    await expect(page.getByText('AutoCAD')).toBeVisible()
  })

  test('Bayu profile tab shows education and experience', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.getByRole('button', { name: 'Profile' }).click()

    await expect(page.getByText('Work Experience')).toBeVisible()
    await expect(page.getByText('Education')).toBeVisible()
    await expect(page.getByText('Bachelor of Architecture')).toBeVisible()
  })

  test('Dani detail shows fewer matched skills than Bayu', async ({ page }) => {
    // Get Bayu's matched skills count
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.waitForSelector('text=Final Score', { timeout: 5_000 })
    const bayuScoreText = await page.getByText(/\d+\.\d+ \/ 100/).first().textContent()
    const bayuScore = parseFloat(bayuScoreText ?? '0')

    // Get Dani's score
    await page.goto(`/candidate/${DANI_ID}`)
    await page.waitForSelector('text=Final Score', { timeout: 5_000 })
    const daniScoreText = await page.getByText(/\d+\.\d+ \/ 100/).first().textContent()
    const daniScore = parseFloat(daniScoreText ?? '0')

    expect(bayuScore).toBeGreaterThan(daniScore)
  })

  test('back link returns to dashboard', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    await page.getByText('Back to Dashboard').click()
    await expect(page).toHaveURL('/')
  })

  test('shows CV text tab when raw text exists', async ({ page }) => {
    await page.goto(`/candidate/${BAYU_ID}`)
    const cvTab = page.getByRole('button', { name: 'CV Text' })
    await expect(cvTab).toBeVisible()
    await cvTab.click()
    await expect(page.getByText('Original CV Text')).toBeVisible()
  })

  test('404 candidate shows error state', async ({ page }) => {
    await page.goto('/candidate/non-existent-id-00000')
    await page.waitForSelector('text=Back to Dashboard', { timeout: 5_000 })
    await expect(page.getByText('Back to Dashboard')).toBeVisible()
  })
})
