/**
 * FSM for L = { x ∈ (0+1)⁺ | last char is 1 AND no substring "00" }
 *
 * States: S, A, B, C
 * Alphabet: { '0', '1' }
 * Start: S
 * Accept: { B }
 *
 * Transition table δ:
 *   S --0--> A   S --1--> B
 *   A --0--> C   A --1--> B
 *   B --0--> A   B --1--> B
 *   C --0--> C   C --1--> C
 */

export const STATES = ['S', 'A', 'B', 'C']
export const ALPHABET = ['0', '1']
export const START_STATE = 'S'
export const ACCEPT_STATES = new Set(['B'])

export const TRANSITIONS = {
  S: { '0': 'A', '1': 'B' },
  A: { '0': 'C', '1': 'B' },
  B: { '0': 'A', '1': 'B' },
  C: { '0': 'C', '1': 'C' },
}

export const STATE_DESCRIPTIONS = {
  S: 'Start state — empty or reset',
  A: 'Last char was 0, no "00" yet',
  B: 'Last char was 1 (accepting state)',
  C: 'Dead/trap state — "00" found',
}

/**
 * Validate that input only contains 0/1 characters.
 * Returns null if valid, or an error message string.
 */
export function validateInput(input) {
  if (input.length === 0) return 'Input is empty — FSM requires at least one character.'
  for (let i = 0; i < input.length; i++) {
    if (input[i] !== '0' && input[i] !== '1') {
      return `Invalid character '${input[i]}' at position ${i + 1} — only '0' and '1' are allowed.`
    }
  }
  return null
}

/**
 * Run the FSM on a binary string and return full trace.
 * @param {string} input
 * @returns {{ steps: Array<{step, char, from, to}>, finalState: string, accepted: boolean, error: string|null }}
 */
export function runFSM(input) {
  const validationError = validateInput(input)
  if (validationError) {
    return { steps: [], finalState: START_STATE, accepted: false, error: validationError }
  }

  let current = START_STATE
  const steps = []

  for (let i = 0; i < input.length; i++) {
    const char = input[i]
    const next = TRANSITIONS[current][char]
    steps.push({ step: i + 1, char, from: current, to: next })
    current = next
  }

  return {
    steps,
    finalState: current,
    accepted: ACCEPT_STATES.has(current),
    error: null,
  }
}
