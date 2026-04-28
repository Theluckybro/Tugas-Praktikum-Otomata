import React, { useState, useCallback, lazy, Suspense } from 'react'
import { Upload, Play, Trash2, Download, ChevronDown, Code2, Table2, GitBranch, Cpu } from 'lucide-react'
import { tokenize, detectLang } from './tokenizer/lexer.js'
import TokenTable from './components/TokenTable.jsx'

const AutomataView  = lazy(() => import('./components/AutomataView.jsx'))
const FsmSimulator  = lazy(() => import('./fsm/FsmSimulator.jsx'))

const SAMPLE_CODE = {
  c: `#include <stdio.h>

int main() {
    int x = 10;
    float pi = 3.14;
    char *msg = "Hello, World!";

    // Simple loop
    for (int i = 0; i < x; i++) {
        printf("%s %d\\n", msg, i);
    }

    /* Block comment
       multi-line */
    if (x == 10 && pi > 3.0) {
        return 0;
    }
    return -1;
}`,
  java: `import java.util.ArrayList;

public class Main {
    private static final int MAX = 100;

    public static void main(String[] args) {
        ArrayList<Integer> list = new ArrayList<>();
        int sum = 0;

        for (int i = 0; i < MAX; i++) {
            list.add(i * 2);
            sum += i;
        }

        // Print result
        System.out.println("Sum: " + sum);

        if (sum > 1000) {
            System.out.println("Large sum!");
        } else {
            System.out.println("Small sum.");
        }
    }
}`,
  python: `# Python example
def fibonacci(n):
    """Return nth Fibonacci number."""
    if n <= 1:
        return n
    a, b = 0, 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b

class Calculator:
    def __init__(self):
        self.result = 0.0

    def add(self, x, y):
        self.result = x + y
        return self.result

calc = Calculator()
print(fibonacci(10))
print(calc.add(3.14, 2.71))`,
}

const LANG_OPTIONS = [
  { value: 'c',       label: 'C / C++' },
  { value: 'java',    label: 'Java' },
  { value: 'python',  label: 'Python' },
  { value: 'generic', label: 'Generic' },
]

const TABS = [
  { id: 'tokens',   label: 'Token Table',     icon: Table2 },
  { id: 'automata', label: 'DFA Diagram',     icon: GitBranch },
]

export default function App() {
  const [page, setPage] = useState('lexer')  // 'lexer' | 'fsm'

  const [source, setSource] = useState(SAMPLE_CODE.c)
  const [lang, setLang] = useState('c')
  const [tokens, setTokens] = useState([])
  const [hasRun, setHasRun] = useState(false)
  const [activeTab, setActiveTab] = useState('tokens')
  const [fileName, setFileName] = useState('')
  const [error, setError] = useState(null)

  const handleRun = useCallback(() => {
    try {
      setError(null)
      const result = tokenize(source, lang)
      setTokens(result)
      setHasRun(true)
      setActiveTab('tokens')
    } catch (e) {
      setError(e.message)
    }
  }, [source, lang])

  const handleClear = () => {
    setSource('')
    setTokens([])
    setHasRun(false)
    setFileName('')
    setError(null)
  }

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    setFileName(file.name)
    const detectedLang = detectLang(file.name)
    if (detectedLang !== 'generic') setLang(detectedLang)
    const reader = new FileReader()
    reader.onload = (ev) => {
      setSource(ev.target.result)
      setHasRun(false)
      setTokens([])
    }
    reader.readAsText(file)
  }

  const handleLangChange = (e) => {
    const l = e.target.value
    setLang(l)
    if (SAMPLE_CODE[l] && !fileName) {
      setSource(SAMPLE_CODE[l])
      setHasRun(false)
      setTokens([])
    }
  }

  const handleExportCSV = () => {
    const header = 'ID,Token,Category,Line,Col\n'
    const rows = tokens.map(t =>
      `${t.id},"${t.value.replace(/"/g, '""')}",${t.category},${t.line},${t.col}`
    ).join('\n')
    const blob = new Blob([header + rows], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'tokens.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const lineCount = source.split('\n').length

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      {/* Header */}
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 rounded-lg p-1.5">
              <Code2 size={20} className="text-white" />
            </div>
            <div>
              <h1 className="text-base font-bold text-white leading-tight">Praktikum Otomata</h1>
              <p className="text-xs text-gray-500">DFA Lexical Analyzer · FSM Simulator</p>
            </div>
          </div>

          {/* Page switcher */}
          <nav className="flex items-center gap-1 bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setPage('lexer')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors
                ${page === 'lexer' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Code2 size={13} /> Lexical Analyzer
            </button>
            <button
              onClick={() => setPage('fsm')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors
                ${page === 'fsm' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-gray-200'}`}
            >
              <Cpu size={13} /> FSM Simulator
            </button>
          </nav>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            {page === 'lexer' && hasRun && (
              <span className="bg-green-900/40 text-green-400 border border-green-800 px-2 py-1 rounded-full">
                {tokens.length} tokens
              </span>
            )}
          </div>
        </div>
      </header>

      {/* FSM Simulator page */}
      {page === 'fsm' && (
        <Suspense fallback={<div className="flex items-center justify-center h-64 text-gray-500 text-sm">Loading…</div>}>
          <FsmSimulator />
        </Suspense>
      )}

      {/* Lexical Analyzer page */}
      {page === 'lexer' && (
      <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Controls bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Language selector */}
          <div className="relative">
            <select
              value={lang}
              onChange={handleLangChange}
              className="appearance-none bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 pr-8 text-sm text-gray-200 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer"
            >
              {LANG_OPTIONS.map(o => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
            <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
          </div>

          {/* File upload */}
          <label className="flex items-center gap-2 bg-gray-800 border border-gray-700 hover:border-gray-500 rounded-lg px-3 py-2 text-sm text-gray-300 cursor-pointer transition-colors">
            <Upload size={14} />
            {fileName || 'Upload file'}
            <input type="file" accept=".c,.h,.java,.py,.txt,.js,.ts,.cpp" onChange={handleFileUpload} className="hidden" />
          </label>

          <div className="flex-1" />

          {/* Action buttons */}
          {hasRun && (
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-300 transition-colors"
            >
              <Download size={14} /> Export CSV
            </button>
          )}
          <button
            onClick={handleClear}
            className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-400 transition-colors"
          >
            <Trash2 size={14} /> Clear
          </button>
          <button
            onClick={handleRun}
            disabled={!source.trim()}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors"
          >
            <Play size={14} /> Tokenize
          </button>
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Code editor */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Source Code</label>
              <span className="text-xs text-gray-600">{lineCount} lines · {source.length} chars</span>
            </div>
            <div className="relative flex-1">
              {/* Line numbers */}
              <div className="absolute left-0 top-0 bottom-0 w-10 bg-gray-900 border-r border-gray-800 rounded-l-xl overflow-hidden pointer-events-none">
                <div className="pt-3 pb-3 text-right pr-2">
                  {source.split('\n').map((_, i) => (
                    <div key={i} className="text-gray-700 text-xs font-mono leading-6">{i + 1}</div>
                  ))}
                </div>
              </div>
              <textarea
                value={source}
                onChange={e => { setSource(e.target.value); setHasRun(false) }}
                spellCheck={false}
                className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 pr-4 py-3 text-sm font-mono text-gray-100 focus:outline-none focus:ring-1 focus:ring-blue-500 resize-none leading-6"
                style={{ minHeight: '420px' }}
              />
            </div>
            {error && (
              <div className="bg-red-900/30 border border-red-800 rounded-lg px-3 py-2 text-sm text-red-400">
                Error: {error}
              </div>
            )}
          </div>

          {/* Output panel */}
          <div className="flex flex-col gap-2">
            {/* Tabs */}
            <div className="flex items-center gap-1 border-b border-gray-800 pb-2">
              {TABS.map(tab => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors
                      ${activeTab === tab.id
                        ? 'bg-gray-700 text-white'
                        : 'text-gray-500 hover:text-gray-300'}`}
                  >
                    <Icon size={13} />
                    {tab.label}
                  </button>
                )
              })}
            </div>

            {activeTab === 'tokens' && (
              <>
                {!hasRun ? (
                  <div className="flex-1 flex items-center justify-center rounded-xl border border-dashed border-gray-700 min-h-[420px]">
                    <div className="text-center text-gray-600">
                      <Play size={32} className="mx-auto mb-3 opacity-40" />
                      <p className="text-sm">Press <span className="text-blue-400 font-semibold">Tokenize</span> to analyze the source code</p>
                    </div>
                  </div>
                ) : (
                  <TokenTable tokens={tokens} />
                )}
              </>
            )}

            {activeTab === 'automata' && (
              <Suspense fallback={<div className="flex items-center justify-center h-48 text-gray-500 text-sm">Loading diagram…</div>}>
                <AutomataView />
              </Suspense>
            )}
          </div>
        </div>
      </div>
      )}
    </div>
  )
}
