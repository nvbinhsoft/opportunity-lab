import { spawn } from 'node:child_process'
import { join, sep } from 'node:path'
import { createInterface } from 'node:readline'
import { pathToFileURL } from 'node:url'

function waitForClose(closed, milliseconds) {
  let timer
  return Promise.race([
    closed.then(() => true),
    new Promise((resolve) => { timer = setTimeout(resolve, milliseconds, false) }),
  ]).finally(() => clearTimeout(timer))
}

function startBackend(work, directory) {
  const frontend = pathToFileURL(join(work, 'frontend') + sep).href
  const child = spawn('java', [
    '-jar', join(work, 'backend', 'browser-test', 'backend.jar'),
    '--server.address=127.0.0.1',
    '--server.port=0',
    `--opportunity-lab.journal.path=${join(directory, 'problems.json')}`,
    `--spring.web.resources.static-locations=${frontend}`,
  ], { cwd: directory, stdio: ['pipe', 'pipe', 'pipe'] })

  const closed = new Promise((resolve) => child.once('close', resolve))
  const startup = new AbortController()
  const signal = AbortSignal.any([startup.signal, AbortSignal.timeout(25_000)])
  const lines = createInterface({ input: child.stdout })
  let output = ''
  const capture = (chunk) => { output = (output + chunk).slice(-16_000) }
  child.stdout.on('data', capture)
  child.stderr.on('data', capture)

  const port = new Promise((resolve, reject) => {
    child.on('error', reject)
    child.once('close', (code, signal) => reject(new Error(`Backend exited with ${signal ?? code}`)))
    signal.addEventListener('abort', () => reject(signal.reason), { once: true })
    lines.on('line', (line) => {
      const match = /^OPPORTUNITY_LAB_TEST_PORT=(\d+)$/.exec(line)
      if (match) resolve(Number(match[1]))
    })
  }).finally(() => lines.close())

  const ready = port.then(async (port) => {
    const url = `http://127.0.0.1:${port}`
    const response = await fetch(`${url}/api/health`, { signal })
    if (!response.ok || (await response.json()).status !== 'UP') {
      throw new Error(`Backend health check failed (HTTP ${response.status})`)
    }
    return url
  }).catch((error) => {
    throw new Error(`${error.message}\n${output}`, { cause: error })
  })

  let stopping
  async function stop() {
    startup.abort(new Error('Backend startup cancelled'))
    child.kill('SIGTERM')
    if (await waitForClose(closed, 4_000)) return

    child.kill('SIGKILL')
    if (!await waitForClose(closed, 2_000)) throw new Error(`Backend process ${child.pid} did not exit`)
  }

  return { ready, stop: () => stopping ??= stop() }
}

export function manageBackend(work, directory) {
  let process
  let url
  let restarting = false
  let stopped = false

  async function start() {
    if (stopped) throw new Error('Backend startup cancelled')
    if (process) throw new Error('Backend already started')
    process = startBackend(work, directory)
    url = await process.ready
  }

  return {
    start,
    get url() { return url },
    async restart() {
      if (!url || restarting || stopped) throw new Error('Backend is not ready to restart')
      restarting = true
      try {
        await process.stop()
        url = undefined
        process = undefined
        await start()
      } finally {
        restarting = false
      }
    },
    async stop() {
      stopped = true
      await process?.stop()
    },
  }
}
