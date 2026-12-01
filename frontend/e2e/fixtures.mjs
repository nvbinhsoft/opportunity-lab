import { mkdtemp } from 'node:fs/promises'
import { join } from 'node:path'
import { test as base } from '@playwright/test'
import { manageBackend } from './backend.mjs'

export async function newBackend() {
  const work = join(process.env.OPPORTUNITY_LAB_BROWSER_RUN_DIR, 'work')
  return manageBackend(work, await mkdtemp(join(work, 'journal-')))
}

export const test = base.extend({
  backend: async ({}, use) => {
    const backend = await newBackend()
    try {
      await backend.start()
      await use(backend)
    } finally {
      await backend.stop()
    }
  },
})

export { expect } from '@playwright/test'
