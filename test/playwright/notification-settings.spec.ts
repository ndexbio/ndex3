import { test, expect, TEST_USER } from './fixtures/authenticated'

test('saves the monthly usage email preference across reloads', async ({ page }) => {
  let user = {
    ...TEST_USER,
    properties: { emailUsageStats: true, anotherSetting: 'preserved' },
  }

  await page.route('**/openid-connect/3p-cookies/step1.html', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: '<script>parent.postMessage("supported", "*")</script>',
    }),
  )
  await page.route('**/v3/users/signin', (route) =>
    route.fulfill({ json: user }),
  )
  await page.route('**/v2/user**', async (route) => {
    if (route.request().method() === 'PUT') {
      user = route.request().postDataJSON()
      return route.fulfill({ status: 204 })
    }
    return route.fulfill({ json: user })
  })

  await page.goto('/settings/')
  const usageEmails = page.getByRole('switch', { name: /monthly usage statistics/i })
  await expect(usageEmails).toBeChecked()
  await usageEmails.click()
  await page.getByRole('button', { name: 'Save Settings' }).click()
  await expect(page.getByText('Settings updated', { exact: true })).toBeVisible()
  expect(user.properties).toEqual({ emailUsageStats: false, anotherSetting: 'preserved' })

  await page.reload()
  await expect(usageEmails).not.toBeChecked()
})
