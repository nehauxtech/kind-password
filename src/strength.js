export const MIN_LENGTH = 8

const LABELS = ['', 'Too short', 'Getting there', 'Good', 'Strong']

// Returns the strength level (0 to 4), its name, and one kind next step.
export function evaluate(pw) {
  const len = pw.length
  const hasNumber = /\d/.test(pw)
  const hasLower = /[a-z]/.test(pw)
  const hasUpper = /[A-Z]/.test(pw)
  const hasSymbol = /[^A-Za-z0-9]/.test(pw)

  let level
  let hint
  let nudge // short version used in the gentle blur message

  if (len === 0) {
    level = 0
    hint = 'Use 8 or more characters'
  } else if (len < MIN_LENGTH) {
    const n = MIN_LENGTH - len
    level = 1
    hint = `Add ${n} more character${n === 1 ? '' : 's'}`
    nudge = `${n} more character${n === 1 ? '' : 's'}`
  } else if (!hasNumber) {
    level = 2
    hint = 'Try adding a number'
    nudge = 'add a number'
  } else if (!hasLower && !hasUpper) {
    level = 2
    hint = 'Try adding a few letters'
    nudge = 'add some letters'
  } else if (!hasUpper) {
    level = 2
    hint = 'Try adding a capital letter'
    nudge = 'add a capital'
  } else if (!hasLower) {
    level = 2
    hint = 'Try adding a lowercase letter'
    nudge = 'add lowercase'
  } else if (hasSymbol || len >= 14) {
    level = 4
    hint = 'Hard to guess. Nice work'
  } else {
    level = 3
    hint = 'Add a symbol to make it stronger'
  }

  return { level, label: LABELS[level], hint, nudge, ok: level >= 3 }
}
