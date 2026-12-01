import { expect, newBackend, test } from './fixtures.mjs'

test('cancels a backend that is still starting', async () => {
  const backend = await newBackend()
  const starting = backend.start()
  const cancelled = expect(starting).rejects.toThrow('Backend startup cancelled')
  await backend.stop()
  await cancelled
})

test('cancels a restart while the old backend is shutting down', async ({ backend }) => {
  const restarting = backend.restart()
  const cancelled = expect(restarting).rejects.toThrow('Backend startup cancelled')
  const overlapping = expect(backend.restart()).rejects.toThrow('Backend is not ready to restart')
  await backend.stop()
  await Promise.all([cancelled, overlapping])
})
