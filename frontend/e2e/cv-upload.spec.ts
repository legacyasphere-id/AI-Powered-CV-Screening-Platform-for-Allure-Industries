import { test, expect } from '@playwright/test'

test.describe('CV Upload Page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/upload')
    await page.waitForSelector('text=Submit a CV', { timeout: 5_000 })
  })

  test('shows pipeline steps', async ({ page }) => {
    await expect(page.getByText('Upload')).toBeVisible()
    await expect(page.getByText('Extract')).toBeVisible()
    await expect(page.getByText('Score')).toBeVisible()
    await expect(page.getByText('Rank')).toBeVisible()
  })

  test('upload and paste tabs exist', async ({ page }) => {
    await expect(page.getByRole('button', { name: /Upload PDF/i })).toBeVisible()
    await expect(page.getByRole('button', { name: /Paste Text/i })).toBeVisible()
  })

  test('drop zone is visible on upload tab', async ({ page }) => {
    await expect(page.getByText('Drop your CV here')).toBeVisible()
    await expect(page.getByText('PDF only')).toBeVisible()
  })

  test('switching to paste tab shows textarea', async ({ page }) => {
    await page.getByRole('button', { name: /Paste Text/i }).click()
    const textarea = page.getByPlaceholder('Paste the full CV text here...')
    await expect(textarea).toBeVisible()
  })

  test('paste tab process button is disabled with short text', async ({ page }) => {
    await page.getByRole('button', { name: /Paste Text/i }).click()

    const processButton = page.getByRole('button', { name: 'Process CV' })
    await expect(processButton).toBeDisabled()

    // Type too little text
    await page.getByPlaceholder('Paste the full CV text here...').fill('Short')
    await expect(processButton).toBeDisabled()
  })

  test('paste tab process button enables with sufficient text', async ({ page }) => {
    await page.getByRole('button', { name: /Paste Text/i }).click()

    const longCvText = 'Budi Santoso\nSoftware Engineer\nJakarta, Indonesia\n' +
      'Skills: Python, React, TypeScript, Machine Learning, TensorFlow\n' +
      'Education: Bachelor of Computer Science, Universitas Indonesia 2020\n' +
      'Experience: 3 years at PT Tokopedia as Backend Engineer\n' +
      'Working on data pipelines and recommendation systems\n'.repeat(3)

    await page.getByPlaceholder('Paste the full CV text here...').fill(longCvText)

    const processButton = page.getByRole('button', { name: 'Process CV' })
    await expect(processButton).toBeEnabled()
  })

  test('paste and process CV in demo mode', async ({ page }) => {
    await page.getByRole('button', { name: /Paste Text/i }).click()

    const cvText = 'Ahmad Fauzi\nJunior Architect\nYogyakarta, Indonesia\n' +
      'Skills: AutoCAD, SketchUp, Revit, Technical Drawing, Project Management\n' +
      'Education: Bachelor of Architecture, Universitas Gadjah Mada, 2022\n' +
      'Experience: 2 years at PT Arsitek Nusantara\n' +
      'Worked on residential and commercial building projects.\n' +
      'Proficient in technical drawing and 3D modeling. ' +
      'Strong communication and project coordination skills.\n'.repeat(2)

    await page.getByPlaceholder('Paste the full CV text here...').fill(cvText)
    await page.getByRole('button', { name: 'Process CV' }).click()

    // Show loading state
    await expect(page.getByText('Processing...')).toBeVisible({ timeout: 3_000 })

    // Wait for success (demo mode takes 1.5s)
    await expect(page.getByText('CV Submitted Successfully')).toBeVisible({ timeout: 10_000 })
  })

  test('how it works info box is visible', async ({ page }) => {
    await expect(page.getByText('How it works')).toBeVisible()
    await expect(page.getByText('Gemini AI extracts structured candidate information')).toBeVisible()
  })

  test('navigation to dashboard works from header', async ({ page }) => {
    await page.getByRole('link', { name: /Dashboard/i }).click()
    await expect(page).toHaveURL('/')
  })
})
