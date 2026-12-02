import { useEffect, useRef, useState } from 'react'
import ProblemAssessment from './ProblemAssessment'
import type { AssessmentSaveAttempt } from './ProblemAssessment'
import type { AssessmentRatings, Problem } from './problemJournal'

type Props = {
  problems: Problem[]
  assessmentAttempts: ReadonlyMap<string, AssessmentSaveAttempt>
  onSaveAssessment: (problemId: string, ratings: AssessmentRatings) => Promise<boolean>
  onDismissAssessmentError: (problemId: string) => void
}

const minScore = 4
const maxScore = 20
const scoreCutoffs = Array.from({ length: maxScore - minScore + 1 }, (_, index) => minScore + index)

export default function OpportunityDashboard({ problems, assessmentAttempts, onSaveAssessment, onDismissAssessmentError }: Props) {
  const [status, setStatus] = useState('all')
  const [minimum, setMinimum] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const selectedButton = useRef<HTMLButtonElement>(null)
  const detailsHeading = useRef<HTMLHeadingElement>(null)
  const resultsHeading = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (selectedId !== null) detailsHeading.current?.focus()
  }, [selectedId])

  let assessedCount = 0
  let scoreTotal = 0
  for (const { assessment } of problems) {
    if (assessment) {
      assessedCount++
      scoreTotal += assessment.score
    }
  }
  const average = assessedCount ? (scoreTotal / assessedCount).toFixed(1) : '—'
  const cutoff = minimum === '' ? 0 : Number(minimum)
  const ranked = problems.filter(({ assessment }) => {
    if (status === 'unassessed') return assessment === undefined
    if (assessment === undefined) return status === 'all' && cutoff === 0
    return assessment.score >= cutoff
  }).sort((first, second) =>
    (second.assessment?.score ?? 0) - (first.assessment?.score ?? 0) || second.createdAt - first.createdAt,
  )
  const selected = problems.find((problem) => problem.id === selectedId)

  function clearFilters() {
    setStatus('all')
    setMinimum('')
  }

  function closeDetails() {
    setSelectedId(null)
    if (selectedButton.current?.isConnected) selectedButton.current.focus()
    else resultsHeading.current?.focus()
  }

  return (
    <>
      <section aria-label="Opportunity summary">
        <dl className="dashboard-summary">
          <div><dt>Total problems</dt><dd>{problems.length}</dd></div>
          <div><dt>Assessed</dt><dd>{assessedCount}</dd></div>
          <div><dt>Unassessed</dt><dd>{problems.length - assessedCount}</dd></div>
          <div><dt>Average opportunity score</dt><dd className="dashboard-average">{average}</dd></div>
        </dl>
      </section>

      {problems.length === 0 ? (
        <p className="empty">No problems yet. <a href="#journal">Add a problem in the journal</a>.</p>
      ) : (
        <>
          <div className="dashboard-filters">
            <label>
              Assessment status
              <select value={status} onChange={(event) => {
                setStatus(event.target.value)
                if (event.target.value === 'unassessed') setMinimum('')
              }}>
                <option value="all">All</option>
                <option value="assessed">Assessed</option>
                <option value="unassessed">Unassessed</option>
              </select>
            </label>
            <label>
              Minimum opportunity score
              <select value={minimum} disabled={status === 'unassessed'} onChange={(event) => setMinimum(event.target.value)}>
                <option value="">Any score</option>
                {scoreCutoffs.map((score) => <option key={score} value={score}>{score}</option>)}
              </select>
            </label>
            <button className="assessment-toggle" type="button" disabled={status === 'all' && minimum === ''} onClick={clearFilters}>
              Clear filters
            </button>
          </div>

          <div className="dashboard-results">
            <section aria-labelledby="dashboard-results-heading">
              <h2 id="dashboard-results-heading" ref={resultsHeading} tabIndex={-1}>Ranked problems</h2>
              {ranked.length === 0 ? (
                <p className="empty" role="status">No problems match your filters.</p>
              ) : (
                <ol className="dashboard-ranking" role="list">
                  {ranked.map((problem) => {
                    const expanded = selectedId === problem.id
                    return (
                      <li key={problem.id}>
                        <button
                          className="dashboard-row"
                          type="button"
                          aria-expanded={expanded}
                          aria-controls={expanded ? 'dashboard-problem-details' : undefined}
                          onClick={(event) => {
                            if (expanded) {
                              closeDetails()
                            } else {
                              selectedButton.current = event.currentTarget
                              setSelectedId(problem.id)
                            }
                          }}
                        >
                          <span>{problem.title}</span>
                          {problem.assessment
                            ? <strong className="dashboard-score">{problem.assessment.score} / {maxScore}</strong>
                            : <span className="dashboard-unassessed">Unassessed</span>}
                        </button>
                      </li>
                    )
                  })}
                </ol>
              )}
            </section>

            {selected && (
              <section id="dashboard-problem-details" className="panel dashboard-detail" aria-label="Problem details">
                <div className="dashboard-detail-heading">
                  <h2 ref={detailsHeading} tabIndex={-1}>{selected.title}</h2>
                  <button className="assessment-toggle" type="button" onClick={closeDetails}>Close details</button>
                </div>
                {selected.description && <p className="problem-description">{selected.description}</p>}
                <ProblemAssessment
                  key={selected.id}
                  assessment={selected.assessment}
                  attempt={assessmentAttempts.get(selected.id)}
                  onSave={(ratings) => onSaveAssessment(selected.id, ratings)}
                  onDismissError={() => onDismissAssessmentError(selected.id)}
                />
              </section>
            )}
          </div>
        </>
      )}
    </>
  )
}
