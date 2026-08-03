import { expect, test } from 'playwright/test'

test('starts safely with editing tools and export disabled', async ({ page }) => {
  const errors: string[] = []
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()) })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /Drop a photo/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Brush' })).toBeDisabled()
  await page.getByRole('button', { name: 'File' }).click()
  await expect(page.getByRole('menuitem', { name: /Export as PNG/ })).toBeDisabled()
  expect(errors).toEqual([])
})

test('creates a fixed blank document and enables document tools', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'File' }).click()
  await page.getByRole('menuitem', { name: 'New project' }).click()
  await page.getByRole('button', { name: 'Create blank canvas' }).click()
  await expect(page.getByRole('heading', { name: /Drop a photo/ })).toBeHidden()
  await expect(page.getByRole('button', { name: 'Brush' })).toBeEnabled()
  await expect(page.getByRole('button', { name: 'Crop' })).toBeDisabled()
  await expect(page.getByText('Canvas: 1080×1080px')).toBeVisible()
  await expect(page.getByText('Unsaved changes')).toBeVisible()
})

test('tool shortcuts cannot bypass availability', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('b')
  await expect(page.getByRole('button', { name: 'Brush' })).not.toHaveAttribute('aria-pressed', 'true')
})
