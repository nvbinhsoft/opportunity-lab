import assert from 'node:assert/strict'
import { test } from 'node:test'
import { loadProblems, saveProblem } from '../.vite/test/problemJournal.js'

class MemoryStorage {
  getItem(key) {
    return this[key] ?? null
  }

  setItem(key, value) {
    this[key] = value
  }
}

test('a new journal is empty and ignores unrelated storage keys', () => {
  const storage = new MemoryStorage()
  storage.setItem('another-feature', 'unrelated data')

  assert.deepEqual(loadProblems(storage), [])
})

test('empty and whitespace-only titles are rejected without writing', () => {
  const storage = new MemoryStorage()

  for (const title of ['', ' \t\n\u00a0 ']) {
    assert.deepEqual(saveProblem(storage, title, 'A description'), { error: 'title' })
  }

  assert.deepEqual(Object.keys(storage), [])
})

test('saved problems reload newest first even when both saves share a clock tick', (context) => {
  context.mock.method(Date, 'now', () => 1000)
  const storage = new MemoryStorage()

  const first = saveProblem(storage, ' Late buses ', ' No real-time updates.\nSchedules vary. ')
  const second = saveProblem(storage, 'Bike parking', '')
  const reloadedStorage = Object.assign(new MemoryStorage(), storage)
  const reloaded = loadProblems(reloadedStorage)

  assert.deepEqual(reloaded, second.problems)
  assert.deepEqual(reloaded.map(({ title, description }) => [title, description]), [
    ['Bike parking', ''],
    ['Late buses', 'No real-time updates.\nSchedules vary.'],
  ])
  assert.deepEqual(reloaded[1], first.problems[0])
  assert.notEqual(reloaded[0].id, reloaded[1].id)
})

test('loads valid problems before and after a record with invalid JSON', () => {
  const storage = new MemoryStorage()
  const older = saveProblem(storage, 'Late buses', '').problems[0]
  const malformedKey = 'opportunity-lab:problem:malformed'
  const malformed = '{"title":'
  storage.setItem(malformedKey, malformed)
  const newer = {
    id: 'newer',
    title: 'Bike parking',
    description: '',
    createdAt: older.createdAt + 1,
  }
  storage.setItem('opportunity-lab:problem:newer', JSON.stringify(newer))

  assert.deepEqual(loadProblems(storage), [newer, older])
  assert.equal(storage.getItem(malformedKey), malformed)
})

test('saves and reloads valid problems alongside a record with the wrong shape', () => {
  const storage = new MemoryStorage()
  const older = saveProblem(storage, 'Late buses', '').problems[0]
  const malformedKey = 'opportunity-lab:problem:malformed'
  const malformed = '{"title":42}'
  storage.setItem(malformedKey, malformed)

  const { problems } = saveProblem(storage, 'Bike parking', 'No racks nearby.')

  assert.equal(problems[0].title, 'Bike parking')
  assert.deepEqual(problems.slice(1), [older])
  assert.deepEqual(loadProblems(storage), problems)
  assert.equal(storage.getItem(malformedKey), malformed)
})

test('invalid timestamps are skipped and do not influence the next save', (context) => {
  context.mock.method(Date, 'now', () => 1000)
  const storage = new MemoryStorage()
  const older = saveProblem(storage, 'Late buses', '').problems[0]
  const malformedRecords = ['null', '"1000"', '-1', '1.5', '1e400', '8640000000000001', '9007199254740992']
    .map((timestamp, index) => {
      const id = `invalid-timestamp-${index}`
      const key = `opportunity-lab:problem:${id}`
      const raw = `{"id":"${id}","title":"Bad timestamp","description":"","createdAt":${timestamp}}`
      storage.setItem(key, raw)
      return { key, raw }
    })

  assert.deepEqual(loadProblems(storage), [older])

  const { problems } = saveProblem(storage, 'Bike parking', '')
  assert.equal(problems[0].createdAt, 1001)
  assert.deepEqual(problems.slice(1), [older])
  assert.deepEqual(loadProblems(storage), problems)
  for (const { key, raw } of malformedRecords) {
    assert.equal(storage.getItem(key), raw)
  }
})

test('saves can still be reloaded at the upper timestamp limit', () => {
  const storage = new MemoryStorage()
  const latest = { id: 'latest', title: 'Late buses', description: '', createdAt: 8_640_000_000_000_000 }
  storage.setItem('opportunity-lab:problem:latest', JSON.stringify(latest))

  const { problems } = saveProblem(storage, 'Bike parking', '')

  assert.deepEqual(loadProblems(storage), problems)
  assert.ok(problems.some((problem) => problem.title === 'Bike parking'))
  assert.deepEqual(problems.find((problem) => problem.id === latest.id), latest)
  assert.ok(problems.every((problem) => problem.createdAt === latest.createdAt))
})

test('empty and whitespace-only stored titles are skipped without changing their records', () => {
  const storage = new MemoryStorage()
  const valid = saveProblem(storage, 'Late buses', '').problems[0]
  const emptyKey = 'opportunity-lab:problem:empty'
  const blankKey = 'opportunity-lab:problem:blank'
  const empty = JSON.stringify({ ...valid, id: 'empty', title: '' })
  const blank = JSON.stringify({ ...valid, id: 'blank', title: ' \t\n\u00a0 ' })
  storage.setItem(emptyKey, empty)
  storage.setItem(blankKey, blank)

  assert.deepEqual(loadProblems(storage), [valid])
  assert.equal(storage.getItem(emptyKey), empty)
  assert.equal(storage.getItem(blankKey), blank)
})

test('only the matching storage key can supply a record with a given ID', () => {
  const storage = new MemoryStorage()
  const valid = { id: 'original', title: 'Late buses', description: '', createdAt: 0 }
  const duplicateKey = 'opportunity-lab:problem:duplicate'
  const duplicate = JSON.stringify({ ...valid, title: 'Duplicate', createdAt: 1 })
  const blankIdKey = 'opportunity-lab:problem: '
  const blankId = JSON.stringify({ ...valid, id: ' ' })
  storage.setItem(duplicateKey, duplicate)
  storage.setItem(blankIdKey, blankId)
  storage.setItem('opportunity-lab:problem:original', JSON.stringify(valid))

  assert.deepEqual(loadProblems(storage), [valid])

  const { problems } = saveProblem(storage, 'Bike parking', '')
  assert.deepEqual(problems.map((problem) => problem.title), ['Bike parking', 'Late buses'])
  assert.deepEqual(loadProblems(storage), problems)
  assert.equal(storage.getItem(duplicateKey), duplicate)
  assert.equal(storage.getItem(blankIdKey), blankId)
})

test('a new save preserves an occupied key even when its stored record is malformed', (context) => {
  const storage = new MemoryStorage()
  const occupiedId = '00000000-0000-4000-8000-000000000001'
  const availableId = '00000000-0000-4000-8000-000000000002'
  const malformedKey = `opportunity-lab:problem:${occupiedId}`
  const malformed = '{"title":'
  storage.setItem(malformedKey, malformed)
  const ids = [occupiedId, availableId]
  context.mock.method(crypto, 'randomUUID', () => ids.shift())

  const { problems } = saveProblem(storage, 'Bike parking', '')

  assert.equal(problems[0].id, availableId)
  assert.deepEqual(loadProblems(storage), problems)
  assert.equal(storage.getItem(malformedKey), malformed)
})

test('a failed save preserves previous entries and allows a retry', (context) => {
  const storage = new MemoryStorage()
  const existing = saveProblem(storage, 'Late buses', '').problems
  const write = context.mock.method(storage, 'setItem', () => {
    throw new Error('Storage is full')
  })

  assert.throws(() => saveProblem(storage, 'Bike parking', ''), /Storage is full/)
  assert.deepEqual(loadProblems(storage), existing)

  write.mock.restore()
  saveProblem(storage, 'Bike parking', '')
  assert.deepEqual(loadProblems(storage).map((problem) => problem.title), ['Bike parking', 'Late buses'])
})
