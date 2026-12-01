import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadProblems, readLegacyProblems, saveProblem } from '../.vite/test/problemJournal.js'

const first = { id: 'first', title: 'Late buses', description: 'No real-time updates.', createdAt: 10 }
const second = { id: 'second', title: 'Bike parking', description: '', createdAt: 11 }
const prefix = 'opportunity-lab:problem:'

function legacyStorage(records) {
  return {
    ...records,
    getItem(key) {
      return Object.hasOwn(this, key) ? this[key] : null
    },
  }
}

function useBrowserStorage(context, window) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window')
  Object.defineProperty(globalThis, 'window', { configurable: true, value: window })
  context.after(() => {
    if (original) Object.defineProperty(globalThis, 'window', original)
    else delete globalThis.window
  })
}

test('legacy reads retain valid entries in order and leave malformed and unrelated data alone', () => {
  const records = {
    [prefix + first.id]: JSON.stringify(first),
    [prefix + 'malformed']: '{"title":',
    [prefix + 'duplicate']: JSON.stringify(first),
    [prefix + 'blank']: JSON.stringify({ ...first, id: 'blank', title: ' \t\n\u00a0 ' }),
    [prefix + 'future']: JSON.stringify({ ...first, id: 'future', createdAt: 8_640_000_000_000_001 }),
    'unrelated-data': JSON.stringify({ ...second, id: 'unrelated-data' }),
    [prefix + second.id]: JSON.stringify(second),
  }
  const storage = legacyStorage(records)

  assert.deepEqual(readLegacyProblems(storage), [second, first])
  for (const [key, value] of Object.entries(records)) assert.equal(storage.getItem(key), value)
})

test('a browser with inaccessible storage still loads the backend journal', async (context) => {
  useBrowserStorage(context, {
    get localStorage() {
      throw new Error('Storage is disabled')
    },
  })
  const fetch = context.mock.method(globalThis, 'fetch', async () => Response.json([second, first]))
  const signal = new AbortController().signal

  assert.deepEqual(await loadProblems(signal), [second, first])
  assert.deepEqual(fetch.mock.calls[0].arguments, ['/api/problems', { cache: 'no-store', signal }])
})

test('legacy entries are sent oldest first and the backend returns the combined journal', async (context) => {
  useBrowserStorage(context, {
    localStorage: legacyStorage({
      [prefix + first.id]: JSON.stringify({ ...first, unusedField: 'Ignored by the old journal' }),
      [prefix + second.id]: JSON.stringify(second),
    }),
  })
  const third = { id: 'third', title: 'Missing signs', description: '', createdAt: 12 }
  const fetch = context.mock.method(globalThis, 'fetch', async () => Response.json([third, second, first]))

  assert.deepEqual(await loadProblems(new AbortController().signal), [third, second, first])
  const [url, options] = fetch.mock.calls[0].arguments
  assert.equal(url, '/api/problems/import')
  assert.equal(options.method, 'POST')
  assert.deepEqual(JSON.parse(options.body), [first, second])
})

test('a load surfaces failed and malformed responses and can be retried', async (context) => {
  const responses = [new Response(null, { status: 503 }), Response.json({ problems: [] }), Response.json([])]
  context.mock.method(globalThis, 'fetch', async () => responses.shift())
  const signal = new AbortController().signal

  await assert.rejects(loadProblems(signal), /request failed \(503\)/)
  await assert.rejects(loadProblems(signal), /Invalid Problem Journal response/)
  assert.deepEqual(await loadProblems(signal), [])
})

test('the client sends problem fields and the save key, and surfaces a failed save', async (context) => {
  const responses = [new Response(null, { status: 500 }), Response.json(first, { status: 201 })]
  const fetch = context.mock.method(globalThis, 'fetch', async () => responses.shift())

  await assert.rejects(saveProblem(first.title, first.description, first.id), /request failed \(500\)/)
  assert.deepEqual(await saveProblem(first.title, first.description, first.id), first)
  for (const call of fetch.mock.calls) {
    const [url, options] = call.arguments
    assert.equal(url, '/api/problems')
    assert.equal(options.method, 'POST')
    assert.equal(options.headers['Idempotency-Key'], first.id)
    assert.deepEqual(JSON.parse(options.body), { title: first.title, description: first.description })
  }
})
