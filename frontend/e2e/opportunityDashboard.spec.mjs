import { expect, test } from './fixtures.mjs'

const low = { severity: 1, frequency: 1, willingnessToPay: 1, dissatisfaction: 1 }
const medium = { severity: 4, frequency: 3, willingnessToPay: 3, dissatisfaction: 3 }
const high = { severity: 5, frequency: 5, willingnessToPay: 5, dissatisfaction: 5 }

async function createProblem(request, backend, title, { description = '', ratings } = {}) {
  const created = await request.post(`${backend.url}/api/problems`, { data: { title, description } })
  await expect(created).toBeOK()
  if (ratings) {
    const { id } = await created.json()
    const assessed = await request.put(`${backend.url}/api/problems/assessment`, {
      params: { problemId: id }, data: ratings,
    })
    await expect(assessed).toBeOK()
  }
}

async function expectSummary(page, expected) {
  const summary = page.getByRole('region', { name: 'Opportunity summary' })
  await expect(summary.getByRole('term')).toHaveText([
    'Total problems', 'Assessed', 'Unassessed', 'Average opportunity score',
  ])
  await expect(summary.getByRole('definition')).toHaveText(expected)
}

function rankings(page) {
  return page.getByRole('region', { name: 'Ranked problems' })
}

async function expectRanking(page, names) {
  const rows = rankings(page).getByRole('listitem').getByRole('button')
  await expect(rows).toHaveCount(names.length)
  for (const [index, name] of names.entries()) await expect(rows.nth(index)).toHaveAccessibleName(name)
}

async function fillAssessment(form, ratings) {
  for (const [name, rating] of Object.entries(ratings)) {
    await form.locator(`select[name="${name}"]`).selectOption(String(rating))
  }
}

test('ranks assessed problems and combines filters without changing summary statistics', async ({ page, backend }) => {
  await createProblem(page.request, backend, 'Older tie', { ratings: medium })
  await createProblem(page.request, backend, 'Highest score', { ratings: high })
  await createProblem(page.request, backend, 'Lowest score', { ratings: low })
  await createProblem(page.request, backend, 'Newer tie', { ratings: medium })
  await createProblem(page.request, backend, 'No score')

  await page.goto(backend.url)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Problem Journal')
  const dashboardLink = page.getByRole('link', { name: 'Discovery Dashboard' })
  await dashboardLink.click()
  await expect(dashboardLink).toHaveAttribute('aria-current', 'page')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Opportunity Discovery Dashboard')

  const assessedRows = ['Highest score 20 / 20', 'Newer tie 13 / 20', 'Older tie 13 / 20', 'Lowest score 4 / 20']
  await expectRanking(page, [...assessedRows, 'No score Unassessed'])
  await expectSummary(page, ['5', '4', '1', '12.5'])

  const minimum = page.getByRole('combobox', { name: 'Minimum opportunity score' })
  const status = page.getByRole('combobox', { name: 'Assessment status' })
  await minimum.selectOption('4')
  await expectRanking(page, assessedRows)
  await status.selectOption('assessed')
  await minimum.selectOption('13')
  await expectRanking(page, assessedRows.slice(0, 3))
  await minimum.selectOption('20')
  await expectRanking(page, assessedRows.slice(0, 1))
  await status.selectOption('unassessed')
  await expect(minimum).toBeDisabled()
  await expect(minimum).toHaveValue('')
  await expectRanking(page, ['No score Unassessed'])
  await expectSummary(page, ['5', '4', '1', '12.5'])

  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(status).toHaveValue('all')
  await expect(minimum).toBeEnabled()
  await expectRanking(page, [...assessedRows, 'No score Unassessed'])
})

test('distinguishes an empty journal, missing scores, and no filter matches', async ({ page, backend }) => {
  await page.goto(`${backend.url}/#dashboard`)
  await expectSummary(page, ['0', '0', '0', '—'])
  await expect(page.getByText('No problems yet.', { exact: false })).toBeVisible()
  await page.getByRole('link', { name: 'Add a problem in the journal' }).click()
  await page.getByRole('textbox', { name: 'Title' }).fill('Missing signs')
  await page.getByRole('button', { name: 'Save problem' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'Problem saved.' })).toBeVisible()

  await page.getByRole('link', { name: 'Discovery Dashboard' }).click()
  await expectSummary(page, ['1', '0', '1', '—'])
  await expectRanking(page, ['Missing signs Unassessed'])
  await page.getByRole('combobox', { name: 'Assessment status' }).selectOption('assessed')
  await expect(rankings(page).getByRole('status')).toHaveText('No problems match your filters.')
  await expectSummary(page, ['1', '0', '1', '—'])
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expectRanking(page, ['Missing signs Unassessed'])
})

test('adds and edits an assessment from original details and refreshes the shared rankings', async ({ page, backend }) => {
  await createProblem(page.request, backend, 'Booking errors', { ratings: medium })
  await createProblem(page.request, backend, 'Slow refunds', { description: 'Refunds take two weeks to arrive.' })
  await page.goto(`${backend.url}/#dashboard`)

  const details = page.getByRole('region', { name: 'Problem details' })
  await rankings(page).getByRole('button', { name: 'Slow refunds Unassessed' }).click()
  await expect(details.getByRole('heading', { name: 'Slow refunds' })).toBeFocused()
  await expect(details.getByText('Refunds take two weeks to arrive.')).toBeVisible()
  const form = details.getByRole('form', { name: 'Problem assessment' })
  const submit = form.getByRole('button', { name: 'Save assessment' })

  await details.getByRole('button', { name: 'Add assessment' }).click()
  await fillAssessment(form, high)
  await submit.click()
  await expect(details.getByRole('status')).toHaveText('Assessment saved.')
  await expectRanking(page, ['Slow refunds 20 / 20', 'Booking errors 13 / 20'])
  await expectSummary(page, ['2', '2', '0', '16.5'])

  await page.getByRole('combobox', { name: 'Minimum opportunity score' }).selectOption('13')
  await details.getByRole('button', { name: 'Edit assessment' }).click()
  await fillAssessment(form, low)
  await submit.click()
  await expectRanking(page, ['Booking errors 13 / 20'])
  await expectSummary(page, ['2', '2', '0', '8.5'])
  await expect(details.getByText('Opportunity score 4 / 20')).toBeVisible()
  await expect(details.getByRole('status')).toHaveText('Assessment saved.')

  await details.getByRole('button', { name: 'Close details' }).click()
  await expect(rankings(page).getByRole('heading')).toBeFocused()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expectRanking(page, ['Booking errors 13 / 20', 'Slow refunds 4 / 20'])

  await page.getByRole('link', { name: 'Problem Journal' }).click()
  const journal = page.getByRole('region', { name: 'Saved problems' })
  await expect(journal.getByRole('heading', { level: 3 })).toHaveText(['Slow refunds', 'Booking errors'])
  await expect(journal.getByText('Opportunity score 4 / 20')).toBeVisible()
  await page.goBack()
  await page.reload()
  await expectRanking(page, ['Booking errors 13 / 20', 'Slow refunds 4 / 20'])
  await expectSummary(page, ['2', '2', '0', '8.5'])
})

test('reports a delayed load and recovers after retrying a failed request', async ({ page, backend }) => {
  await createProblem(page.request, backend, 'Missing signs')
  let failLoad
  const delayed = new Promise((resolve) => { failLoad = resolve })
  await page.route('**/api/problems', async (route) => {
    await delayed
    await route.fulfill({ status: 503 })
  }, { times: 1 })

  try {
    await page.goto(`${backend.url}/#dashboard`)
    await expect(page.getByRole('status')).toHaveText('Loading saved problems…')
    await expect(page.getByRole('region', { name: 'Opportunity summary' })).toHaveCount(0)
  } finally {
    failLoad()
  }
  await expect(page.getByRole('alert')).toHaveText('Couldn’t load your saved problems.')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expectRanking(page, ['Missing signs Unassessed'])
  await expectSummary(page, ['1', '0', '1', '—'])
})

test('keeps draft ratings and the confirmed ranking after a failed assessment save', async ({ page, backend }) => {
  await createProblem(page.request, backend, 'Booking errors', { ratings: medium })
  await page.goto(`${backend.url}/#dashboard`)
  await rankings(page).getByRole('button', { name: 'Booking errors 13 / 20' }).click()
  const details = page.getByRole('region', { name: 'Problem details' })
  await details.getByRole('button', { name: 'Edit assessment' }).click()
  const form = details.getByRole('form', { name: 'Problem assessment' })
  const submit = form.getByRole('button', { name: 'Save assessment' })
  await fillAssessment(form, high)
  await page.route((url) => url.pathname === '/api/problems/assessment', (route) => route.fulfill({ status: 503 }), { times: 1 })

  await submit.click()
  await expect(details.getByRole('alert')).toHaveText('Couldn’t confirm the assessment save. Try again.')
  for (const name of Object.keys(high)) await expect(form.locator(`select[name="${name}"]`)).toHaveValue('5')
  await expectRanking(page, ['Booking errors 13 / 20'])
  await expectSummary(page, ['1', '1', '0', '13.0'])

  await submit.click()
  await expect(details.getByRole('status')).toHaveText('Assessment saved.')
  await expectRanking(page, ['Booking errors 20 / 20'])
  await expectSummary(page, ['1', '1', '0', '20.0'])
})

test('recovers a failed assessment draft after closing details and switching views', async ({ page, backend }) => {
  await createProblem(page.request, backend, 'Booking errors', { ratings: medium })
  await page.goto(`${backend.url}/#dashboard`)
  const row = rankings(page).getByRole('button', { name: 'Booking errors 13 / 20' })
  await row.click()
  const details = page.getByRole('region', { name: 'Problem details' })
  await details.getByRole('button', { name: 'Edit assessment' }).click()
  const form = details.getByRole('form', { name: 'Problem assessment' })
  await fillAssessment(form, high)

  let failSave
  const delayed = new Promise((resolve) => { failSave = resolve })
  await page.route((url) => url.pathname === '/api/problems/assessment', async (route) => {
    await delayed
    await route.fulfill({ status: 503 })
  }, { times: 1 })

  const savedProblem = page.getByRole('region', { name: 'Saved problems' }).getByRole('listitem')
  try {
    await form.getByRole('button', { name: 'Save assessment' }).click()
    await expect(details.getByRole('status')).toHaveText('Saving assessment…')
    await details.getByRole('button', { name: 'Close details' }).click()
    await expect(details).toHaveCount(0)
    await page.getByRole('link', { name: 'Problem Journal' }).click()
    await expect(savedProblem.getByRole('status')).toHaveText('Saving assessment…')
  } finally {
    failSave()
  }

  await expect(savedProblem.getByRole('alert')).toHaveText('Couldn’t confirm the assessment save. Try again.')
  await page.getByRole('link', { name: 'Discovery Dashboard' }).click()
  await row.click()
  await expect(details.getByRole('alert')).toHaveText('Couldn’t confirm the assessment save. Try again.')
  for (const name of Object.keys(high)) await expect(form.locator(`select[name="${name}"]`)).toHaveValue('5')
  await form.getByRole('button', { name: 'Save assessment' }).click()
  await expect(details.getByRole('status')).toHaveText('Assessment saved.')
  await expectRanking(page, ['Booking errors 20 / 20'])
  await expectSummary(page, ['1', '1', '0', '20.0'])
})
