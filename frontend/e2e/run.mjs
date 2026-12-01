import { spawn } from 'node:child_process'
import { mkdir, mkdtemp, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../.vite/playwright/', import.meta.url))
await mkdir(root, { recursive: true })
const runDirectory = await mkdtemp(join(root, 'run-'))
const work = join(runDirectory, 'work')

function run(command, args, env = process.env) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { env, stdio: 'inherit' })
    let interrupted
    const interrupt = (signal) => {
      if (interrupted) return
      interrupted = signal
      // Playwright handles SIGINT by waiting for worker teardown and writing reports.
      child.kill(command === 'playwright' ? 'SIGINT' : signal)
    }
    process.on('SIGINT', interrupt)
    process.on('SIGTERM', interrupt)
    child.once('error', reject)
    child.once('close', (code, signal) => {
      process.off('SIGINT', interrupt)
      process.off('SIGTERM', interrupt)
      if (code === 0 && !interrupted) resolve()
      else reject(new Error(`${command} exited with ${interrupted ?? signal ?? code}`))
    })
  })
}

try {
  await run('npm', ['run', 'build', '--', '--outDir', join(work, 'frontend')])
  await run('../backend/gradlew', [
    '-p', '../backend',
    '--project-cache-dir', join(work, 'gradle-cache'),
    `-PbrowserTestBuildDirectory=${join(work, 'backend')}`,
    'prepareBrowserTestBackend',
  ])
  await run('playwright', ['test', ...process.argv.slice(2)], {
    ...process.env, OPPORTUNITY_LAB_BROWSER_RUN_DIR: runDirectory,
  })
} finally {
  await rm(work, { recursive: true, force: true })
}
