import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { loadProblems, saveProblem } from './problemJournal'

function readJournal() {
  try {
    return loadProblems(window.localStorage)
  } catch {
    return null
  }
}

export default function App() {
  const [problems, setProblems] = useState(readJournal)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [feedback, setFeedback] = useState<'title' | 'storage' | 'saved' | null>(null)
  const titleInput = useRef<HTMLInputElement>(null)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    try {
      const result = saveProblem(window.localStorage, title, description)
      if (result.error) {
        setFeedback(result.error)
        titleInput.current?.focus()
        return
      }

      setProblems(result.problems)
      setTitle('')
      setDescription('')
      setFeedback('saved')
      titleInput.current?.focus()
    } catch {
      setFeedback('storage')
    }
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
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                />
              </div>

              <div className="form-actions">
                <button type="submit">Save problem</button>
                <span className="save-status" role="status">
                  {feedback === 'saved' ? 'Problem saved.' : ''}
                </span>
              </div>
              {feedback === 'storage' && (
                <p className="error" role="alert">This browser couldn’t save the problem. Try again.</p>
              )}
            </form>
          </section>

          <section className="saved" aria-labelledby="saved-problems-heading">
            <h2 id="saved-problems-heading">Saved problems</h2>
            {problems === null ? (
              <p className="empty" role="alert">This browser couldn’t load your saved problems.</p>
            ) : problems.length === 0 ? (
              <p className="empty">Use the form to add your first problem.</p>
            ) : (
              <ol className="problem-list" role="list">
                {problems.map((problem) => (
                  <li key={problem.id}>
                    <h3>{problem.title}</h3>
                    {problem.description && <p>{problem.description}</p>}
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      </main>
    </>
  )
}
