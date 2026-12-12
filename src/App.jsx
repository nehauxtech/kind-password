import { useEffect, useState } from 'react'
import PasswordField from './PasswordField.jsx'

// Keeps focus in the field when a demo button is clicked.
const keepFocus = (e) => e.preventDefault()

export default function App() {
  const [slow, setSlow] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)

  useEffect(() => {
    document.documentElement.style.setProperty('--speed', slow ? '3' : '1')
  }, [slow])

  return (
    <div className="stage">
      <main className="screen">
        <PasswordField resetSignal={resetSignal} />
      </main>

      <div className="demo" role="group" aria-label="Demo controls">
        <button
          type="button"
          className="chip"
          aria-pressed={slow}
          onMouseDown={keepFocus}
          onClick={() => setSlow((s) => !s)}
        >
          <span className="switch" aria-hidden="true" />
          Slow motion
        </button>
        <button
          type="button"
          className="chip"
          onMouseDown={keepFocus}
          onClick={() => setResetSignal((n) => n + 1)}
        >
          Reset
        </button>
      </div>
    </div>
  )
}
