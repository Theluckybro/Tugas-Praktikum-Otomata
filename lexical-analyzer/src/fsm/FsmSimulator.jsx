import React, { useState, useCallback, useRef, useEffect, lazy, Suspense } from 'react'
import {
  Play, SkipForward, RotateCcw, ChevronRight, CheckCircle2, XCircle,
  Info, Cpu, ArrowRight,
} from 'lucide-react'
import { runFSM, validateInput, START_STATE, TRANSITIONS, STATE_DESCRIPTIONS, ACCEPT_STATES } from './fsm.js'

const FsmDiagram = lazy(() => import('./FsmDiagram.jsx'))

const EXAMPLES = [
  { label: '1',       result: true  },
  { label: '101',     result: true  },
  { label: '1011',    result: true  },
  { label: '010101',  result: true  },
  { label: '0',       result: false },
  { label: '100',     result: false },
  { label: '001',     result: false },
  { label: '00',      result: false },
]

export default function FsmSimulator() {
  const [input, setInput]           = useState('')
  const [result, setResult]         = useState(null)   // { steps, finalState, accepted, error }
  const [stepIndex, setStepIndex]   = useState(-1)     // -1 = not stepping, >=0 = step mode
  const [isStepMode, setIsStepMode] = useState(false)
  const inputRef = useRef(null)

  /* ── helpers ─────────────────────────────────────────────────────── */
  const currentState = (() => {
    if (!result) return null
    if (stepIndex < 0) return result.finalState
    if (stepIndex === 0) return START_STATE
    return result.steps[stepIndex - 1]?.to ?? START_STATE
  })()

  const currentEdge = (() => {
    if (!result || !isStepMode) return null
    if (stepIndex <= 0) return null
    const s = result.steps[stepIndex - 1]
    return s ? { from: s.from, char: s.char } : null
  })()

  /* ── actions ─────────────────────────────────────────────────────── */
  const handleRun = useCallback(() => {
    const r = runFSM(input.trim())
    setResult(r)
    setIsStepMode(false)
    setStepIndex(-1)
  }, [input])

  const handleStepMode = useCallback(() => {
    const r = runFSM(input.trim())
    if (r.error) { setResult(r); return }
    setResult(r)
    setIsStepMode(true)
    setStepIndex(0)
  }, [input])

  const handleNextStep = useCallback(() => {
    if (!result) return
    setStepIndex(i => Math.min(i + 1, result.steps.length))
  }, [result])

  const handleReset = () => {
    setResult(null)
    setStepIndex(-1)
    setIsStepMode(false)
    setInput('')
    inputRef.current?.focus()
  }

  const handleInputChange = (e) => {
    const val = e.target.value.replace(/[^01]/g, '')
    setInput(val)
    setResult(null)
    setStepIndex(-1)
    setIsStepMode(false)
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleRun()
  }

  /* ── derived display ─────────────────────────────────────────────── */
  const displaySteps = isStepMode
    ? result?.steps.slice(0, Math.max(0, stepIndex))
    : result?.steps ?? []

  const isFinished = isStepMode && result && stepIndex >= result.steps.length
  const showFinalVerdict = !isStepMode || isFinished

  /* ── render ──────────────────────────────────────────────────────── */
  return (
    <div className="flex flex-col gap-6 py-6 max-w-7xl mx-auto px-4">

      {/* ── Description card ───────────────────────────────────────── */}
      <div className="bg-gray-900 border border-gray-700 rounded-xl p-4 text-sm text-gray-400 flex gap-3">
        <Info size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
        <div>
          <span className="text-gray-200 font-semibold">Language: </span>
          <span className="font-mono text-yellow-300">L = &#123; x ∈ (0+1)⁺ | last char is <b>1</b> AND no substring <b>"00"</b> &#125;</span>
          <div className="mt-1 text-xs text-gray-500">
            States: <span className="font-mono text-gray-300">S · A · B · C</span>&ensp;|&ensp;
            Alphabet: <span className="font-mono text-gray-300">&#123;0, 1&#125;</span>&ensp;|&ensp;
            Start: <span className="font-mono text-blue-400">S</span>&ensp;|&ensp;
            Accept: <span className="font-mono text-green-400">&#123;B&#125;</span>
          </div>
        </div>
      </div>

      {/* ── Input row ──────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex-1 min-w-[200px] relative">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Enter binary string, e.g. 101"
            className="w-full bg-gray-900 border border-gray-700 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg px-4 py-2.5 font-mono text-lg text-gray-100 outline-none transition-colors"
            spellCheck={false}
            autoFocus
          />
          {input && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-600 font-mono">
              len={input.length}
            </span>
          )}
        </div>

        <button
          onClick={handleRun}
          disabled={!input}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <Play size={14} /> Run FSM
        </button>

        <button
          onClick={handleStepMode}
          disabled={!input}
          className="flex items-center gap-2 bg-violet-700 hover:bg-violet-600 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-colors"
        >
          <SkipForward size={14} /> Step-by-step
        </button>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-gray-400 transition-colors"
        >
          <RotateCcw size={14} /> Reset
        </button>
      </div>

      {/* ── Example strings ────────────────────────────────────────── */}
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-xs text-gray-600 uppercase tracking-wider">Examples:</span>
        {EXAMPLES.map(ex => (
          <button
            key={ex.label}
            onClick={() => { setInput(ex.label); setResult(null); setIsStepMode(false); setStepIndex(-1) }}
            className={`px-2.5 py-1 rounded-full text-xs font-mono border transition-colors
              ${ex.result
                ? 'border-green-800 text-green-400 hover:bg-green-900/30'
                : 'border-red-800 text-red-400 hover:bg-red-900/30'}`}
          >
            {ex.label}
          </button>
        ))}
      </div>

      {/* ── Error ──────────────────────────────────────────────────── */}
      {result?.error && (
        <div className="bg-red-900/30 border border-red-800 rounded-lg px-4 py-3 text-sm text-red-300 flex items-center gap-2">
          <XCircle size={16} className="flex-shrink-0" />
          {result.error}
        </div>
      )}

      {/* ── Main results grid ──────────────────────────────────────── */}
      {result && !result.error && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

          {/* Left col: verdict + trace + step controls */}
          <div className="flex flex-col gap-4">

            {/* Verdict */}
            {showFinalVerdict && (
              <div className={`flex items-center gap-3 rounded-xl border px-5 py-4
                ${result.accepted
                  ? 'bg-green-900/20 border-green-700'
                  : 'bg-red-900/20 border-red-800'}`}>
                {result.accepted
                  ? <CheckCircle2 size={28} className="text-green-400 flex-shrink-0" />
                  : <XCircle      size={28} className="text-red-400 flex-shrink-0" />}
                <div>
                  <p className={`text-lg font-bold ${result.accepted ? 'text-green-300' : 'text-red-300'}`}>
                    String <span className="font-mono">"{input}"</span>{' '}
                    {result.accepted ? 'ACCEPTED ✓' : 'REJECTED ✗'}
                  </p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Final state: <span className="font-mono text-white">{result.finalState}</span>
                    &ensp;—&ensp;{STATE_DESCRIPTIONS[result.finalState]}
                  </p>
                </div>
              </div>
            )}

            {/* Step controls */}
            {isStepMode && !isFinished && (
              <div className="flex items-center gap-3 bg-violet-900/20 border border-violet-700 rounded-xl px-4 py-3">
                <Cpu size={16} className="text-violet-400 flex-shrink-0" />
                <span className="text-sm text-violet-300">
                  Step <span className="font-bold">{stepIndex}</span> / {result.steps.length}
                  {stepIndex > 0 && (
                    <> — current state: <span className="font-mono font-bold text-yellow-300">{currentState}</span></>
                  )}
                  {stepIndex === 0 && (
                    <> — current state: <span className="font-mono font-bold text-blue-300">{START_STATE}</span> (start)</>
                  )}
                </span>
                <div className="flex-1" />
                <button
                  onClick={handleNextStep}
                  className="flex items-center gap-1.5 bg-violet-700 hover:bg-violet-600 rounded-lg px-3 py-1.5 text-sm font-semibold text-white transition-colors"
                >
                  Next <ChevronRight size={14} />
                </button>
              </div>
            )}

            {/* Trace table */}
            <div className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
              <div className="px-4 py-2.5 border-b border-gray-800 flex items-center justify-between">
                <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">State Transition Trace</span>
                <span className="text-xs text-gray-600">{displaySteps.length} step{displaySteps.length !== 1 ? 's' : ''}</span>
              </div>
              <div className="overflow-y-auto" style={{ maxHeight: 320 }}>
                {displaySteps.length === 0 && isStepMode && (
                  <div className="px-4 py-6 text-center text-gray-600 text-sm">
                    Press <span className="text-violet-400 font-semibold">Next</span> to advance
                  </div>
                )}
                {displaySteps.length === 0 && !isStepMode && (
                  <div className="px-4 py-6 text-center text-gray-600 text-sm">No steps</div>
                )}
                {displaySteps.length > 0 && (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-gray-800 text-xs text-gray-500 uppercase">
                        <th className="px-4 py-2 text-left">#</th>
                        <th className="px-4 py-2 text-left">Char</th>
                        <th className="px-4 py-2 text-left">From</th>
                        <th className="px-2 py-2"></th>
                        <th className="px-4 py-2 text-left">To</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displaySteps.map((s, idx) => {
                        const isLast = idx === displaySteps.length - 1
                        return (
                          <tr
                            key={idx}
                            className={`border-b border-gray-800/50 transition-colors
                              ${isLast && isStepMode ? 'bg-violet-900/20' : 'hover:bg-gray-800/40'}`}
                          >
                            <td className="px-4 py-2 text-gray-600 font-mono text-xs">{s.step}</td>
                            <td className="px-4 py-2 font-mono text-yellow-300 font-bold text-base">{s.char}</td>
                            <td className="px-4 py-2 font-mono text-blue-300">{s.from}</td>
                            <td className="px-2 py-2 text-gray-600"><ArrowRight size={12} /></td>
                            <td className={`px-4 py-2 font-mono font-semibold
                              ${ACCEPT_STATES.has(s.to) ? 'text-green-400' : s.to === 'C' ? 'text-red-400' : 'text-gray-200'}`}>
                              {s.to}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            {/* Transition table reference */}
            <details className="bg-gray-900 border border-gray-700 rounded-xl overflow-hidden">
              <summary className="px-4 py-2.5 text-xs font-semibold text-gray-400 uppercase tracking-wider cursor-pointer select-none hover:bg-gray-800/40">
                FSM Transition Table
              </summary>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-center">
                  <thead>
                    <tr className="border-t border-gray-800 text-xs text-gray-500 bg-gray-800/40">
                      <th className="px-6 py-2 text-left">State</th>
                      <th className="px-6 py-2">Input 0</th>
                      <th className="px-6 py-2">Input 1</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(TRANSITIONS).map(([state, trans]) => (
                      <tr key={state} className={`border-t border-gray-800/50
                        ${currentState === state && result ? 'bg-yellow-900/20' : 'hover:bg-gray-800/30'}`}>
                        <td className="px-6 py-2 text-left font-mono font-bold">
                          <span className={
                            state === 'S' ? 'text-blue-400' :
                            ACCEPT_STATES.has(state) ? 'text-green-400' :
                            state === 'C' ? 'text-red-400' : 'text-gray-200'
                          }>{state}</span>
                          {state === 'S' && <span className="ml-1 text-xs text-gray-600">(start)</span>}
                          {ACCEPT_STATES.has(state) && <span className="ml-1 text-xs text-gray-600">(accept)</span>}
                          {state === 'C' && <span className="ml-1 text-xs text-gray-600">(dead)</span>}
                        </td>
                        <td className="px-6 py-2 font-mono text-gray-300">{trans['0']}</td>
                        <td className="px-6 py-2 font-mono text-gray-300">{trans['1']}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>

          {/* Right col: FSM diagram */}
          <div className="flex flex-col gap-2">
            <div className="text-xs font-semibold text-gray-400 uppercase tracking-wider">FSM Diagram</div>
            <Suspense fallback={
              <div className="flex items-center justify-center rounded-xl border border-gray-700 h-[460px] text-gray-500 text-sm">
                Loading diagram…
              </div>
            }>
              <FsmDiagram
                activeState={isStepMode ? currentState : null}
                activeEdge={currentEdge}
              />
            </Suspense>
          </div>
        </div>
      )}

      {/* Placeholder when no result yet */}
      {!result && (
        <div className="flex items-center justify-center rounded-xl border border-dashed border-gray-700 min-h-[200px] text-center text-gray-600">
          <div>
            <Play size={36} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm">Enter a binary string above and press <span className="text-blue-400 font-semibold">Run FSM</span></p>
          </div>
        </div>
      )}
    </div>
  )
}
