import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { evaluate } from './strength.js'
import CrossFade from './CrossFade.jsx'

export default function PasswordField({ resetSignal }) {
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const [toggled, setToggled] = useState(false) // skip eye animations on first paint
  const [status, setStatus] = useState('idle') // idle | error | success
  const [shake, setShake] = useState({ n: 0, on: false })

  const inputRef = useRef(null)
  const savedSelection = useRef(null)
  const uid = useId()
  const inputId = `${uid}input`
  const helpId = `${uid}help`

  const result = evaluate(value)

  // Remember the last level so segments can ripple in or out in order
  const prevLevel = useRef(0)
  const fromLevel = prevLevel.current
  useEffect(() => {
    prevLevel.current = result.level
  }, [result.level])

  function segDelay(i) {
    const lv = result.level
    if (lv > fromLevel && i <= lv && i > fromLevel) return (i - fromLevel - 1) * 70
    if (lv < fromLevel && i > lv && i <= fromLevel) return (fromLevel - i) * 50
    return 0
  }

  // Demo reset
  useEffect(() => {
    if (!resetSignal) return
    setValue('')
    setStatus('idle')
    setShake((s) => ({ ...s, on: false }))
    inputRef.current?.focus()
  }, [resetSignal])

  // Put the cursor back where it was after switching the input type
  useLayoutEffect(() => {
    const el = inputRef.current
    const sel = savedSelection.current
    savedSelection.current = null
    if (el && sel && document.activeElement === el) {
      el.setSelectionRange(sel.start, sel.end, sel.dir)
    }
  }, [visible])

  function validate(fromSubmit) {
    if (!value && !fromSubmit) {
      setStatus('idle')
      return
    }
    if (result.ok) {
      setStatus('success')
    } else {
      setStatus('error')
      setShake((s) => ({ n: s.n + 1, on: true }))
    }
  }

  function toggleVisible() {
    const el = inputRef.current
    savedSelection.current = {
      start: el.selectionStart,
      end: el.selectionEnd,
      dir: el.selectionDirection,
    }
    setVisible((v) => !v)
    setToggled(true)
  }

  // Message shown under the bar
  let label = result.label
  let text = result.hint
  if (status === 'error') {
    text = result.level === 0
      ? 'Start with 8 or more characters'
      : `Almost there, ${result.nudge}`
  } else if (status === 'success') {
    text = 'You are all set'
  }
  const spoken = label ? `${label}. ${text}` : text

  const shakeClass = shake.on ? (shake.n % 2 ? 'shake-a' : 'shake-b') : ''

  return (
    <form
      className="card"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        validate(true)
      }}
    >
      <label className="label" htmlFor={inputId}>
        Create a password
      </label>

      <div
        className={`field is-${status} ${shakeClass}`}
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget) setShake((s) => ({ ...s, on: false }))
        }}
      >
        <input
          ref={inputRef}
          id={inputId}
          className="input"
          type={visible ? 'text' : 'password'}
          value={value}
          autoComplete="new-password"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby={helpId}
          aria-invalid={status === 'error'}
          onChange={(e) => {
            setValue(e.target.value)
            setStatus('idle')
          }}
          onBlur={() => validate(false)}
        />

        <span className="adorn">
          {status === 'success' && (
            <svg className="check" viewBox="0 0 24 24" aria-hidden="true">
              <path pathLength="1" d="M5.5 12.5l4.2 4.2L18.5 7.8" />
            </svg>
          )}
          <button
            type="button"
            className="eye"
            aria-label={visible ? 'Hide password' : 'Show password'}
            aria-controls={inputId}
            onMouseDown={(e) => e.preventDefault()}
            onClick={toggleVisible}
          >
            <svg
              className={`eye-icon ${visible ? 'is-open' : 'is-closed'} ${toggled ? 'is-animated' : ''}`}
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path className="lid-bottom" d="M2.5 12C5.5 17.2 18.5 17.2 21.5 12" />
              <path className="lid-top" d="M2.5 12C5.5 6.8 18.5 6.8 21.5 12" />
              <circle className="pupil" cx="12" cy="12" r="2.8" />
              <g className="lashes">
                <path d="M7 15.6l-1.1 1.9" />
                <path d="M12 16.6v2.2" />
                <path d="M17 15.6l1.1 1.9" />
              </g>
            </svg>
          </button>
        </span>
      </div>

      <div className="bar" data-level={result.level} aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className="seg">
            <span
              className={`fill ${i <= result.level ? 'is-on' : ''}`}
              style={{ '--delay': `${segDelay(i)}ms` }}
            />
          </span>
        ))}
      </div>

      <p id={helpId} className="sr-only" aria-live="polite">
        {spoken}
      </p>

      <div className={`helper tone-${status}`} aria-hidden="true">
        <CrossFade k={`${result.level}|${label}|${text}`}>
          {label && (
            <strong className={`state state-${result.level}`}>
              {label}
            </strong>
          )}
          <span className="msg">{text}</span>
        </CrossFade>
      </div>
    </form>
  )
}
