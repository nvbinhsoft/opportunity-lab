const problemKeyPrefix = 'opportunity-lab:problem:'
const maxCreatedAt = 8_640_000_000_000_000 // JavaScript Date's upper limit in milliseconds.

export const assessmentCriteria = [
  { key: 'severity', label: 'Problem severity' },
  { key: 'frequency', label: 'Frequency' },
  { key: 'willingnessToPay', label: 'Willingness to pay' },
  { key: 'dissatisfaction', label: 'Dissatisfaction with existing solutions' },
] as const

export type AssessmentRatings = Record<(typeof assessmentCriteria)[number]['key'], number>
export type Assessment = AssessmentRatings & { score: number }

export type Problem = {
  id: string
  title: string
  description: string
  createdAt: number
  assessment?: Assessment
}

function isProblem(value: unknown): value is Omit<Problem, 'assessment'> {
  return typeof value === 'object' && value !== null
    && 'id' in value && typeof value.id === 'string' && value.id.trim() !== ''
    && 'title' in value && typeof value.title === 'string' && value.title.trim() !== ''
    && 'description' in value && typeof value.description === 'string'
    && 'createdAt' in value && typeof value.createdAt === 'number'
    && Number.isSafeInteger(value.createdAt) && value.createdAt >= 0 && value.createdAt <= maxCreatedAt
}

function isAssessment(value: unknown): value is Assessment {
  if (typeof value !== 'object' || value === null) return false

  const assessment = value as Record<string, unknown>
  let total = 0
  for (const { key } of assessmentCriteria) {
    const rating = assessment[key]
    if (typeof rating !== 'number' || !Number.isInteger(rating) || rating < 1 || rating > 5) return false
    total += rating
  }
  return assessment.score === total
}

function isSavedProblem(value: unknown): value is Problem {
  return isProblem(value) && (!('assessment' in value) || isAssessment(value.assessment))
}

function compareNewestFirst(first: Problem, second: Problem): number {
  return second.createdAt - first.createdAt || second.id.localeCompare(first.id)
}

export function readLegacyProblems(storage: Pick<Storage, 'getItem'>): Problem[] {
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

    if (isProblem(problem) && key === `${problemKeyPrefix}${problem.id}`) {
      const { id, title, description, createdAt } = problem
      problems.push({ id, title, description, createdAt })
    }
  }

  return problems.sort(compareNewestFirst)
}

function readBrowserProblems(): Problem[] {
  try {
    return readLegacyProblems(window.localStorage)
  } catch {
    return []
  }
}

async function readResponse(response: Response): Promise<unknown> {
  if (!response.ok) {
    throw new Error(`Problem Journal request failed (${response.status})`)
  }
  return response.json()
}

export async function loadProblems(signal: AbortSignal): Promise<Problem[]> {
  const legacy = readBrowserProblems()
  const response = legacy.length > 0
    ? await fetch('/api/problems/import', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(legacy.reverse()),
      signal,
    })
    : await fetch('/api/problems', { cache: 'no-store', signal })

  const problems = await readResponse(response)
  if (!Array.isArray(problems) || !problems.every(isSavedProblem)) {
    throw new Error('Invalid Problem Journal response')
  }
  return problems
}

export async function saveProblem(title: string, description: string, requestId: string): Promise<Problem> {
  const response = await fetch('/api/problems', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': requestId },
    body: JSON.stringify({ title, description }),
  })
  const problem = await readResponse(response)
  if (!isSavedProblem(problem)) throw new Error('Invalid saved problem response')
  return problem
}

export async function saveAssessment(problemId: string, ratings: AssessmentRatings): Promise<Assessment> {
  const query = new URLSearchParams({ problemId })
  const response = await fetch(`/api/problems/assessment?${query}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ratings),
  })
  const assessment = await readResponse(response)
  if (!isAssessment(assessment)) throw new Error('Invalid assessment response')
  return assessment
}
