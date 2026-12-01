import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { assessmentCriteria, saveAssessment } from './problemJournal'
import type { Assessment } from './problemJournal'

type Props = {
  problemId: string
  assessment?: Assessment
  onSaved: (assessment: Assessment) => void
}

const ratingOptions = [1, 2, 3, 4, 5]

export default function ProblemAssessment({ problemId, assessment, onSaved }: Props) {
  const [editing, setEditing] = useState(false)
  const [feedback, setFeedback] = useState<'saving' | 'error' | 'saved' | null>(null)
  const formId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const saving = feedback === 'saving'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const data = new FormData(form)
    setFeedback('saving')
    try {
      const saved = await saveAssessment(problemId, {
        severity: Number(data.get('severity')),
        frequency: Number(data.get('frequency')),
        willingnessToPay: Number(data.get('willingnessToPay')),
        dissatisfaction: Number(data.get('dissatisfaction')),
      })
      onSaved(saved)
      setEditing(false)
      setFeedback('saved')
      const focused = document.activeElement
      if (focused === document.body || form.contains(focused)) {
        toggle.current?.focus()
      }
    } catch {
      setFeedback('error')
    }
  }

  return (
    <div className="assessment">
      <div className="assessment-heading">
        {assessment && <strong>Opportunity score <span className="assessment-score">{assessment.score} / 20</span></strong>}
        <button
          className="assessment-toggle"
          type="button"
          ref={toggle}
          aria-expanded={editing}
          aria-controls={editing ? formId : undefined}
          aria-disabled={saving}
          onClick={() => {
            if (saving) return
            setEditing(!editing)
            setFeedback(null)
          }}
        >
          {editing ? 'Cancel' : assessment ? 'Edit assessment' : 'Add assessment'}
        </button>
      </div>

      {editing ? (
        <form id={formId} aria-label="Problem assessment" onSubmit={handleSubmit}>
          <fieldset disabled={saving} aria-label="Rate each criterion from 1 to 5">
            {assessmentCriteria.map(({ key, label }) => (
              <label className="assessment-field" key={key}>
                {label}
                <select name={key} defaultValue={assessment?.[key] ?? ''} required>
                  <option value="" disabled>Choose 1–5</option>
                  {ratingOptions.map((rating) => <option key={rating} value={rating}>{rating}</option>)}
                </select>
              </label>
            ))}
            <div><button type="submit">Save assessment</button></div>
          </fieldset>
        </form>
      ) : assessment && (
        <dl className="assessment-ratings">
          {assessmentCriteria.map(({ key, label }) => (
            <div key={key}>
              <dt>{label}</dt>
              <dd>{assessment[key]} / 5</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="save-status" role="status">
        {saving && 'Saving assessment…'}
        {feedback === 'saved' && 'Assessment saved.'}
      </div>
      {feedback === 'error' && <p className="error" role="alert">Couldn’t confirm the assessment save. Try again.</p>}
    </div>
  )
}
