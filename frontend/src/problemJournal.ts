const problemKeyPrefix = 'opportunity-lab:problem:'
const maxCreatedAt = 8_640_000_000_000_000 // JavaScript Date's upper limit in milliseconds.

type Problem = {
  id: string
  title: string
  description: string
  createdAt: number
}

type JournalStorage = Pick<Storage, 'getItem' | 'setItem'>

function isStoredProblem(value: unknown, key: string): value is Problem {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string' && value.id.trim() !== ''
    && key === `${problemKeyPrefix}${value.id}`
    && 'title' in value && typeof value.title === 'string' && value.title.trim() !== ''
    && 'description' in value && typeof value.description === 'string'
    && 'createdAt' in value && typeof value.createdAt === 'number'
    && Number.isSafeInteger(value.createdAt) && value.createdAt >= 0 && value.createdAt <= maxCreatedAt
}

function compareNewestFirst(first: Problem, second: Problem): number {
  return second.createdAt - first.createdAt || second.id.localeCompare(first.id)
}

export function loadProblems(storage: JournalStorage): Problem[] {
  const problems: Problem[] = []

  for (const key of Object.keys(storage)) {
    if (!key.startsWith(problemKeyPrefix)) continue

    const stored = storage.getItem(key)
    if (stored === null) continue

    let problem: unknown
    try {
      problem = JSON.parse(stored)
    } catch {
      continue
    }

    if (isStoredProblem(problem, key)) problems.push(problem)
  }

  return problems.sort(compareNewestFirst)
}

export function saveProblem(storage: JournalStorage, title: string, description: string) {
  const trimmedTitle = title.trim()
  if (!trimmedTitle) return { error: 'title' } as const

  const problems = loadProblems(storage)
  const latest = problems[0]
  const nextTimestamp = latest ? latest.createdAt + 1 : 0
  let id = crypto.randomUUID()
  while (storage.getItem(`${problemKeyPrefix}${id}`) !== null) {
    id = crypto.randomUUID()
  }

  const problem: Problem = {
    id,
    title: trimmedTitle,
    description: description.trim(),
    createdAt: Math.min(maxCreatedAt, Math.max(Date.now(), nextTimestamp)),
  }

  // Each save writes its own key so open tabs cannot overwrite each other's entries.
  storage.setItem(`${problemKeyPrefix}${problem.id}`, JSON.stringify(problem))
  return { problems: [problem, ...problems].sort(compareNewestFirst) }
}
