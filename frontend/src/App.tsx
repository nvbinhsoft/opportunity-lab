import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { loadProblems, saveProblem } from './problemJournal'
import type { Assessment, Problem } from './problemJournal'
import ProblemAssessment from './ProblemAssessment'

type JournalState = { status: 'loading' | 'error' } | { status: 'ready'; problems: Problem[] }
type SaveAttempt = { id: string; title: string; description: string }

export default function App() {
  const [journal, setJournal] = useState<JournalState>({ status: 'loading' })
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [feedback, setFeedback] = useState<'title' | 'save-error' | 'saving' | 'saved' | null>(null)
  const titleInput = useRef<HTMLInputElement>(null)
  const saveAttempt = useRef<SaveAttempt | null>(null)
  const saving = feedback === 'saving'

  useEffect(() => {
    const controller = new AbortController()
    loadProblems(controller.signal).then(
      (problems) => {
        if (!controller.signal.aborted) setJournal({ status: 'ready', problems })
      },
      () => {
        if (!controller.signal.aborted) setJournal({ status: 'error' })
      },
    )
    return () => controller.abort()
  }, [loadAttempt])

  function retryLoad() {
    setJournal({ status: 'loading' })
    setLoadAttempt((attempt) => attempt + 1)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (journal.status !== 'ready' || saving) return

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()
    if (!trimmedTitle) {
      setFeedback('title')
      titleInput.current?.focus()
      return
    }

    setFeedback('saving')
    try {
      const previous = saveAttempt.current
      const attempt = previous?.title === trimmedTitle && previous.description === trimmedDescription
        ? previous
        : { id: crypto.randomUUID(), title: trimmedTitle, description: trimmedDescription }
      saveAttempt.current = attempt
      const problem = await saveProblem(attempt.title, attempt.description, attempt.id)
      setJournal((current) => current.status === 'ready'
        ? { status: 'ready', problems: [problem, ...current.problems.filter((entry) => entry.id !== problem.id)] }
        : current)
      saveAttempt.current = null
      setTitle('')
      setDescription('')
      setFeedback('saved')
      titleInput.current?.focus()
    } catch {
      setFeedback('save-error')
    }
  }

  function updateAssessment(problemId: string, assessment: Assessment) {
    setJournal((current) => current.status === 'ready'
      ? {
        status: 'ready',
        problems: current.problems.map((problem) => problem.id === problemId ? { ...problem, assessment } : problem),
      }
      : current)
  }

  return (
    <>
      <header className="header">
        <div className="logo-mark" aria-hidden="true">OL</div>
        <div className="brand">Opportunity <span>Lab</span></div>
      </header>

      <main className="container">
        <h1>Problem Journal</h1>
        <p className="subtitle">Record problems you notice and revisit them as you explore ideas.</p>

        <div className="journal">
          <section className="panel" aria-labelledby="add-problem-heading">
            <h2 id="add-problem-heading">Add a problem</h2>
            <form noValidate onSubmit={handleSubmit}>
              <div className="field">
                <label htmlFor="problem-title">Title</label>
                <input
                  id="problem-title"
                  ref={titleInput}
                  required
                  readOnly={saving}
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value)
                    setFeedback(null)
                  }}
                  aria-invalid={feedback === 'title'}
                  aria-describedby={feedback === 'title' ? 'title-error' : undefined}
                />
                {feedback === 'title' && (
                  <p className="error" id="title-error" role="alert">Enter a problem title.</p>
                )}
              </div>

              <div className="field">
                <label htmlFor="problem-description">
                  Description <span className="optional">(optional)</span>
                </label>
                <textarea
                  id="problem-description"
                  rows={4}
                  readOnly={saving}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit" disabled={journal.status !== 'ready' || saving}>Save problem</button>
                <span className="save-status" role="status">
                  {saving && 'Saving problem…'}
                  {feedback === 'saved' && 'Problem saved.'}
                </span>
              </div>
              {feedback === 'save-error' && (
                <p className="error" role="alert">Couldn’t confirm the save. Try again.</p>
              )}
            </form>
          </section>

          <section className="saved" aria-labelledby="saved-problems-heading">
            <h2 id="saved-problems-heading">Saved problems</h2>
            {journal.status === 'loading' && (
              <p className="empty" role="status">Loading saved problems…</p>
            )}
            {journal.status === 'error' && (
              <div className="empty">
                <p className="error" role="alert">Couldn’t load your saved problems.</p>
                <button className="retry" type="button" onClick={retryLoad}>Try again</button>
              </div>
            )}
            {journal.status === 'ready' && (journal.problems.length === 0 ? (
              <p className="empty">Use the form to add your first problem.</p>
            ) : (
              <ol className="problem-list" role="list">
                {journal.problems.map((problem) => (
                  <li key={problem.id}>
                    <h3>{problem.title}</h3>
                    {problem.description && <p className="problem-description">{problem.description}</p>}
                    <ProblemAssessment
                      problemId={problem.id}
                      assessment={problem.assessment}
                      onSaved={(assessment) => updateAssessment(problem.id, assessment)}
                    />
                  </li>
                ))}
              </ol>
            ))}
          </section>
        </div>
      </main>
    </>
  )
}
