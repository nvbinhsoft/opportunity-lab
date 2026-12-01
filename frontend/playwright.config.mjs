import { join } from 'node:path'
import { defineConfig } from '@playwright/test'

const runDirectory = process.env.OPPORTUNITY_LAB_BROWSER_RUN_DIR
if (!runDirectory) throw new Error('Start the browser suite with npm run test:browser')

export default defineConfig({
  testDir: './e2e',
  outputDir: join(runDirectory, 'results'),
  timeout: 60_000,
  use: {
    browserName: 'chromium',
    channel: process.env.PLAYWRIGHT_CHROMIUM_CHANNEL,
    trace: 'retain-on-failure',
  },
})
