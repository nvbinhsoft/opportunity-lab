import { expect, test } from './fixtures.mjs'

const criteria = [
  ['severity', 'Problem severity'],
  ['frequency', 'Frequency'],
  ['willingnessToPay', 'Willingness to pay'],
  ['dissatisfaction', 'Dissatisfaction with existing solutions'],
]
const originalRatings = { severity: 1, frequency: 2, willingnessToPay: 3, dissatisfaction: 5 }
const sameScoreRatings = { severity: 5, frequency: 3, willingnessToPay: 2, dissatisfaction: 1 }
const revisedRatings = { severity: 4, frequency: 3, willingnessToPay: 2, dissatisfaction: 1 }

function savedProblems(page) {
  return page.getByRole('region', { name: 'Saved problems' })
}

function savedProblem(page, title) {
  return savedProblems(page).getByRole('listitem').filter({
    has: page.getByRole('heading', { level: 3, name: title, exact: true }),
  })
}

function ratingField(form, label) {
  return form.getByRole('combobox', { name: label, exact: true })
}

async function selectRatings(form, ratings) {
  for (const [key, label] of criteria) {
    if (key in ratings) await ratingField(form, label).selectOption(String(ratings[key]))
  }
}

async function expectRatings(problem, ratings, score) {
  await expect(problem.getByRole('term')).toHaveText(criteria.map(([, label]) => label))
  await expect(problem.getByRole('definition')).toHaveText(criteria.map(([key]) => `${ratings[key]} / 5`))
  await expect(problem.getByText('Opportunity score')).toHaveText(`Opportunity score ${score} / 20`)
}

async function readJournal(page) {
  const response = await page.request.get(new URL('/api/problems', page.url()).href)
  await expect(response).toBeOK()
  return response.json()
}

function seedLegacyStorage(entries) {
  for (const entry of entries) localStorage.setItem(`opportunity-lab:problem:${entry.id}`, JSON.stringify(entry))
  localStorage.setItem('opportunity-lab:problem:malformed', '{')
}

test('validates titles and shows newly saved problems newest first after reload', async ({ page, backend }) => {
  await page.goto(backend.url)
  const saved = savedProblems(page)
  const title = page.getByRole('textbox', { name: 'Title' })
  const description = page.getByRole('textbox', { name: 'Description (optional)' })
  const save = page.getByRole('button', { name: 'Save problem' })
  const creates = []
  page.on('request', (request) => {
    if (request.method() === 'POST' && new URL(request.url()).pathname === '/api/problems') creates.push(request)
  })

  await expect(saved.getByText('Use the form to add your first problem.')).toBeVisible()
  await title.fill(' \u00a0\ufeff ')
  await save.click()
  await expect(page.getByRole('alert')).toHaveText('Enter a problem title.')
  await expect(title).toBeFocused()
  await expect(title).toHaveAttribute('aria-invalid', 'true')
  expect(creates).toHaveLength(0)

  await title.fill('  Late buses  ')
  await description.fill('  No real-time updates.  ')
  await save.click()
  await expect(saved.getByRole('heading', { level: 3 })).toHaveText(['Late buses'])
  await expect(saved.getByText('No real-time updates.', { exact: true })).toBeVisible()
  await expect(page.getByRole('status').filter({ hasText: 'Problem saved.' })).toBeVisible()
  await expect(title).toHaveValue('')
  await expect(description).toHaveValue('')

  await title.fill('Bike parking')
  await save.click()
  const headings = saved.getByRole('heading', { level: 3 })
  await expect(headings).toHaveText(['Bike parking', 'Late buses'])
  await page.reload()
  await expect(headings).toHaveText(['Bike parking', 'Late buses'])
  expect((await readJournal(page)).map(({ description }) => description)).toEqual(['', 'No real-time updates.'])
})

const draft = { title: 'Late buses', description: 'No real-time updates.' }
const createRetries = [
  ['retries the same draft without a duplicate', draft],
  ['saves a changed title with a fresh key', { ...draft, title: 'Early buses' }],
  ['saves a changed description with a fresh key', { ...draft, description: 'No live arrivals on weekends.' }],
]

for (const [scenario, nextDraft] of createRetries) {
  test(`after losing a committed create response, ${scenario}`, ({ page, backend }) => checkCreateRetry(page, backend, nextDraft))
}

async function checkCreateRetry(page, backend, nextDraft) {
  await page.goto(backend.url)
  const title = page.getByRole('textbox', { name: 'Title' })
  const description = page.getByRole('textbox', { name: 'Description (optional)' })
  const save = page.getByRole('button', { name: 'Save problem' })
  const keys = []
  let firstStatus
  await page.route('**/api/problems', async (route) => {
    const request = route.request()
    if (request.method() !== 'POST') return route.continue()

    keys.push(request.headers()['idempotency-key'])
    if (keys.length === 1) {
      firstStatus = (await route.fetch()).status()
      await route.abort()
    } else {
      await route.continue()
    }
  })

  await title.fill(draft.title)
  await description.fill(draft.description)
  await save.click()
  await expect(page.getByRole('alert')).toHaveText('Couldn’t confirm the save. Try again.')
  await expect(title).toHaveValue(draft.title)
  await expect(description).toHaveValue(draft.description)
  expect(firstStatus).toBe(201)
  const committed = await readJournal(page)
  expect(committed).toEqual([{
    id: keys[0], ...draft, createdAt: expect.any(Number),
  }])

  // Leave the form untouched when retrying the original save.
  const changed = nextDraft !== draft
  if (nextDraft.title !== draft.title) await title.fill(nextDraft.title)
  if (nextDraft.description !== draft.description) await description.fill(nextDraft.description)
  await save.click()
  const headings = savedProblems(page).getByRole('heading', { level: 3 })
  await expect(page.getByRole('status').filter({ hasText: 'Problem saved.' })).toBeVisible()
  expect(keys).toHaveLength(2)
  if (changed) expect(keys[1]).not.toBe(committed[0].id)
  else expect(keys[1]).toBe(committed[0].id)

  const titles = changed ? [nextDraft.title, draft.title] : [draft.title]
  await page.reload()
  await expect(headings).toHaveText(titles)
  const expected = changed ? [{ id: keys[1], ...nextDraft, createdAt: expect.any(Number) }, ...committed] : committed
  expect(await readJournal(page)).toEqual(expected)
}

test('adds and edits all four ratings on a migrated problem and preserves them across a backend restart', async ({
  page, backend, browser,
}) => {
  const older = { id: 'legacy/id + #?', title: 'Late buses', description: 'Legacy note', createdAt: 10 }
  const newer = { id: 'newer-legacy', title: 'Bike parking', description: '', createdAt: 11 }
  const response = await page.request.post(`${backend.url}/api/problems`, { data: { title: 'Missing signs' } })
  expect(response.status()).toBe(201)
  const current = await response.json()
  const migrated = [current, newer, older]
  const titles = [current.title, newer.title, older.title]
  await page.goto(backend.url)
  const headings = savedProblems(page).getByRole('heading', { level: 3 })
  await expect(headings).toHaveText([current.title])
  await page.evaluate(seedLegacyStorage, [newer, older])
  await page.reload()

  await expect(headings).toHaveText(titles)
  expect(await readJournal(page)).toEqual(migrated)
  const problem = savedProblem(page, older.title)
  const form = problem.getByRole('form', { name: 'Problem assessment' })
  const submit = form.getByRole('button', { name: 'Save assessment' })
  const edit = problem.getByRole('button', { name: 'Edit assessment' })

  await problem.getByRole('button', { name: 'Add assessment' }).click()
  const { dissatisfaction, ...partialRatings } = originalRatings
  await selectRatings(form, partialRatings)
  await submit.click()
  await expect(ratingField(form, criteria[3][1])).toBeFocused()
  expect(await readJournal(page)).toEqual(migrated)
  await selectRatings(form, { dissatisfaction })
  await submit.click()
  await expectRatings(problem, originalRatings, 11)

  await edit.click()
  for (const [key, label] of criteria) await expect(ratingField(form, label)).toHaveValue(String(originalRatings[key]))
  await selectRatings(form, sameScoreRatings)
  await problem.getByRole('button', { name: 'Cancel' }).click()
  await expectRatings(problem, originalRatings, 11)

  await edit.click()
  await selectRatings(form, sameScoreRatings)
  await submit.click()
  await expectRatings(problem, sameScoreRatings, 11)

  await edit.click()
  await selectRatings(form, revisedRatings)
  const attempts = []
  let firstStatus
  await page.route((url) => url.pathname === '/api/problems/assessment', async (route) => {
    attempts.push(route.request().postDataJSON())
    if (attempts.length > 1) return route.continue()
    firstStatus = (await route.fetch()).status()
    await route.abort()
  })
  await submit.click()
  await expect(problem.getByRole('alert')).toHaveText('Couldn’t confirm the assessment save. Try again.')
  for (const [key, label] of criteria) await expect(ratingField(form, label)).toHaveValue(String(revisedRatings[key]))
  expect(firstStatus).toBe(200)
  const expected = [current, newer, { ...older, assessment: { ...revisedRatings, score: 10 } }]
  expect(await readJournal(page)).toEqual(expected)
  await submit.click()
  await expectRatings(problem, revisedRatings, 10)
  expect(attempts).toEqual([revisedRatings, revisedRatings])
  expect(await readJournal(page)).toEqual(expected)

  await backend.restart()
  const freshPage = await browser.newPage()
  try {
    await freshPage.goto(backend.url)
    const freshJournal = savedProblems(freshPage)
    await expect(freshJournal.getByRole('heading', { level: 3 })).toHaveText(titles)
    await expectRatings(savedProblem(freshPage, older.title), revisedRatings, 10)
    expect(await readJournal(freshPage)).toEqual(expected)
  } finally {
    await freshPage.close()
  }

  // Supply the same legacy records at the replacement backend's new origin.
  await page.addInitScript(seedLegacyStorage, [newer, older])
  const [replay] = await Promise.all([
    page.waitForResponse((response) => new URL(response.url()).pathname === '/api/problems/import'),
    page.goto(backend.url),
  ])
  expect(replay.status()).toBe(200)
  expect(await replay.json()).toEqual(expected)
  await expect(headings).toHaveText(titles)
  await expectRatings(problem, revisedRatings, 10)
  expect(await readJournal(page)).toEqual(expected)
})
