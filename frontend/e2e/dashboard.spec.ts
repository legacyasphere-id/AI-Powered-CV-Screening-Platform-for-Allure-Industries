import { test, expect } from '@playwright/test'

test.describe('Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    // Wait for the candidate table to appear
    await page.waitForSelector('text=Candidate Dashboard', { timeout: 10_000 })
  })

  test('shows page title and job info', async ({ page }) => {
    await expect(page.getByText('Candidate Dashboard')).toBeVisible()
    await expect(page.getByText('Junior Architect')).toBeVisible()
    await expect(page.getByText('2+ yrs exp required')).toBeVisible()
  })

  test('displays all 5 sample candidates', async ({ page }) => {
    // All 5 real candidate names must appear
    await expect(page.getByText('Bayu')).toBeVisible()
    await expect(page.getByText('Permana Abadi')).toBeVisible()
    await expect(page.getByText('Mohamad')).toBeVisible()
    await expect(page.getByText('Indri')).toBeVisible()
    await expect(page.getByText('Dani')).toBeVisible()
  })

  test('Bayu is ranked #1', async ({ page }) => {
    // The first rank badge should be #1 next to Bayu
    const rows = page.locator('table tbody tr')
    const firstRow = rows.first()
    await expect(firstRow.getByText('#1')).toBeVisible()
    await expect(firstRow.getByText('Bayu')).toBeVisible()
  })

  test('Dani is ranked #5', async ({ page }) => {
    const rows = page.locator('table tbody tr')
    const lastRow = rows.last()
    await expect(lastRow.getByText('#5')).toBeVisible()
    await expect(lastRow.getByText('Dani')).toBeVisible()
  })

  test('Bayu score is higher than Dani score', async ({ page }) => {
    // Extract scores from the table
    const rows = page.locator('table tbody tr')
    const firstScoreText = await rows.first().locator('td').last().textContent()
    const lastScoreText = await rows.last().locator('td').last().textContent()

    const firstScore = parseFloat(firstScoreText ?? '0')
    const lastScore = parseFloat(lastScoreText ?? '0')

    expect(firstScore).toBeGreaterThan(lastScore)
  })

  test('shows stat cards', async ({ page }) => {
    await expect(page.getByText('Total Candidates')).toBeVisible()
    await expect(page.getByText('Excellent Match')).toBeVisible()
    await expect(page.getByText('Avg Score')).toBeVisible()
    await expect(page.getByText('Top Candidate')).toBeVisible()
  })

  test('demo mode badge is visible', async ({ page }) => {
    await expect(page.getByText('Demo Mode')).toBeVisible()
  })

  test('search filters candidates', async ({ page }) => {
    const searchInput = page.getByPlaceholder('Search by name, location, or skill...')
    await searchInput.fill('Bayu')

    // Should show Bayu but not Dani
    await expect(page.getByRole('row', { name: /Bayu/ })).toBeVisible()
    await expect(page.getByRole('row', { name: /Dani/ })).not.toBeVisible()
  })

  test('score filter hides low scorers', async ({ page }) => {
    const scoreFilter = page.getByRole('combobox')
    await scoreFilter.selectOption('80') // ≥ 80 excellent

    // Only Bayu should remain visible (highest scorer)
    await expect(page.getByText('Showing')).toContainText('1')
  })

  test('export CSV button exists', async ({ page }) => {
    const csvButton = page.getByRole('button', { name: /CSV/i })
    await expect(csvButton).toBeVisible()
  })

  test('export JSON button exists', async ({ page }) => {
    const jsonButton = page.getByRole('button', { name: /JSON/i })
    await expect(jsonButton).toBeVisible()
  })

  test('submit CV button navigates to upload', async ({ page }) => {
    await page.getByText('+ Submit CV').click()
    await expect(page).toHaveURL('/upload')
    await expect(page.getByText('Submit a CV')).toBeVisible()
  })
})
