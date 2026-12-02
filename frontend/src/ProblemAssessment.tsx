import { useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { assessmentCriteria } from './problemJournal'
import type { Assessment, AssessmentRatings } from './problemJournal'

export type AssessmentSaveAttempt = { status: 'saving' | 'error'; ratings: AssessmentRatings }

type Props = {
  assessment?: Assessment
  attempt?: AssessmentSaveAttempt
  onSave: (ratings: AssessmentRatings) => Promise<boolean>
  onDismissError: () => void
}

const ratingOptions = [1, 2, 3, 4, 5]

export default function ProblemAssessment({ assessment, attempt, onSave, onDismissError }: Props) {
  const [editorOpen, setEditorOpen] = useState(false)
  const [saved, setSaved] = useState(false)
  const formId = useId()
  const toggle = useRef<HTMLButtonElement>(null)
  const editing = editorOpen || attempt !== undefined
  const saving = attempt?.status === 'saving'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return

    const form = event.currentTarget
    const data = new FormData(form)
    setEditorOpen(false)
    const confirmed = await onSave({
      severity: Number(data.get('severity')),
      frequency: Number(data.get('frequency')),
      willingnessToPay: Number(data.get('willingnessToPay')),
      dissatisfaction: Number(data.get('dissatisfaction')),
    })
    if (!confirmed) return

    setSaved(true)
    const focused = document.activeElement
    if (focused === document.body || form.contains(focused)) {
      toggle.current?.focus()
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
            if (attempt?.status === 'error') onDismissError()
            setEditorOpen(!editing)
            setSaved(false)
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
                <select name={key} defaultValue={attempt?.ratings[key] ?? assessment?.[key] ?? ''} required>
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
        {saved && 'Assessment saved.'}
      </div>
      {attempt?.status === 'error' && <p className="error" role="alert">Couldn’t confirm the assessment save. Try again.</p>}
    </div>
  )
}
