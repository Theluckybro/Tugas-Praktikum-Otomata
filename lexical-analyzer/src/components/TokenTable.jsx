import React, { useMemo, useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { CATEGORY } from '../tokenizer/rules.js'

const CATEGORY_COLORS = {
  [CATEGORY.KEYWORD]:    'bg-purple-900/40 text-purple-300 border-purple-700',
  [CATEGORY.OPERATOR]:   'bg-blue-900/40 text-blue-300 border-blue-700',
  [CATEGORY.IDENTIFIER]: 'bg-indigo-900/40 text-indigo-300 border-indigo-700',
  [CATEGORY.NUMBER]:     'bg-green-900/40 text-green-300 border-green-700',
  [CATEGORY.STRING]:     'bg-orange-900/40 text-orange-300 border-orange-700',
  [CATEGORY.COMMENT]:    'bg-gray-800/40 text-gray-400 border-gray-700',
  [CATEGORY.MATH_EXPR]:  'bg-yellow-900/40 text-yellow-300 border-yellow-700',
  [CATEGORY.UNKNOWN]:    'bg-red-900/40 text-red-300 border-red-700',
}

const ALL_CATEGORIES = Object.values(CATEGORY)

export default function TokenTable({ tokens }) {
  const [search, setSearch] = useState('')
  const [activeFilters, setActiveFilters] = useState(new Set())

  const toggleFilter = (cat) => {
    setActiveFilters(prev => {
      const next = new Set(prev)
      next.has(cat) ? next.delete(cat) : next.add(cat)
      return next
    })
  }

  const filtered = useMemo(() => {
    return tokens.filter(t => {
      const matchCat = activeFilters.size === 0 || activeFilters.has(t.category)
      const matchSearch = search === '' ||
        t.value.toLowerCase().includes(search.toLowerCase()) ||
        t.category.toLowerCase().includes(search.toLowerCase())
      return matchCat && matchSearch
    })
  }, [tokens, search, activeFilters])

  const stats = useMemo(() => {
    const map = {}
    for (const t of tokens) map[t.category] = (map[t.category] ?? 0) + 1
    return map
  }, [tokens])

  if (tokens.length === 0) return null

  return (
    <div className="flex flex-col gap-4">
      {/* Stats row */}
      <div className="flex flex-wrap gap-2">
        {ALL_CATEGORIES.map(cat => stats[cat] ? (
          <button
            key={cat}
            onClick={() => toggleFilter(cat)}
            className={`px-3 py-1 rounded-full text-xs font-medium border transition-all
              ${CATEGORY_COLORS[cat]}
              ${activeFilters.has(cat) ? 'ring-2 ring-white/30 scale-105' : 'opacity-80 hover:opacity-100'}`}
          >
            {cat} <span className="font-bold ml-1">{stats[cat]}</span>
          </button>
        ) : null)}
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search tokens or categories..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-9 pr-4 py-2 text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {(search || activeFilters.size > 0) && (
          <button
            onClick={() => { setSearch(''); setActiveFilters(new Set()) }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-xs"
          >
            Clear
          </button>
        )}
      </div>

      {/* Result count */}
      <p className="text-xs text-gray-500">
        Showing <span className="text-gray-300 font-semibold">{filtered.length}</span> of{' '}
        <span className="text-gray-300 font-semibold">{tokens.length}</span> tokens
      </p>

      {/* Table */}
      <div className="overflow-auto rounded-xl border border-gray-700 max-h-[500px]">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-gray-800 text-gray-400 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3 text-right w-12">#</th>
              <th className="px-4 py-3 text-left">Token</th>
              <th className="px-4 py-3 text-left">Category</th>
              <th className="px-4 py-3 text-center">Line</th>
              <th className="px-4 py-3 text-center">Col</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-800">
            {filtered.map(t => (
              <tr key={t.id} className="hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-2 text-right text-gray-600 font-mono text-xs">{t.id}</td>
                <td className="px-4 py-2">
                  <code className="font-mono bg-gray-900 px-2 py-0.5 rounded text-sm text-gray-100 whitespace-pre">
                    {t.value.length > 60 ? t.value.slice(0, 60) + '…' : t.value}
                  </code>
                </td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium border ${CATEGORY_COLORS[t.category]}`}>
                    {t.category}
                  </span>
                </td>
                <td className="px-4 py-2 text-center text-gray-400 font-mono text-xs">{t.line}</td>
                <td className="px-4 py-2 text-center text-gray-400 font-mono text-xs">{t.col}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="text-center py-12 text-gray-500 text-sm">No tokens match your filter.</div>
        )}
      </div>
    </div>
  )
}
