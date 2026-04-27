import { useState, useMemo, useCallback, useRef } from 'react'
import data from './data.json'
import { useEvals } from './useEvals'
import { exportCsv } from './exportCsv'
import SubmissionCard from './SubmissionCard'

const FILTERS = ['all', 'pending', 'shortlisted', 'rejected']
const SORTS = [
  { value: 'default',     label: 'Default Order' },
  { value: 'az',          label: 'Team Name A–Z' },
  { value: 'project',     label: 'Project Title A–Z' },
  { value: 'shortlisted', label: 'Shortlisted First' },
]

export default function App() {
  const { getEval, setStatus, setNote, shortlistedCount, evals } = useEvals()
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('default')
  const [search, setSearch] = useState('')
  const searchDebounce = useRef(null)

  const onSearch = (e) => {
    const val = e.target.value
    clearTimeout(searchDebounce.current)
    searchDebounce.current = setTimeout(() => setSearch(val.toLowerCase()), 160)
  }

  const counts = useMemo(() => {
    const c = { pending: 0, shortlisted: 0, rejected: 0 }
    data.forEach((_, i) => { c[getEval(i).status]++ })
    return c
  }, [getEval])

  const indices = useMemo(() => {
    let list = data.map((_, i) => i)

    if (filter !== 'all')
      list = list.filter(i => getEval(i).status === filter)

    if (search)
      list = list.filter(i => {
        const r = data[i]
        return (
          r['Team Name']?.toLowerCase().includes(search) ||
          r['Project Title']?.toLowerCase().includes(search) ||
          r['Short Elevator Pitch (3-4 lines)']?.toLowerCase().includes(search)
        )
      })

    if (sort === 'az')
      list.sort((a, b) => (data[a]['Team Name'] || '').localeCompare(data[b]['Team Name'] || ''))
    else if (sort === 'project')
      list.sort((a, b) => (data[a]['Project Title'] || '').localeCompare(data[b]['Project Title'] || ''))
    else if (sort === 'shortlisted') {
      const order = { shortlisted: 0, pending: 1, rejected: 2 }
      list.sort((a, b) => order[getEval(a).status] - order[getEval(b).status])
    }

    return list
  }, [filter, sort, search, getEval])

  const pillClass = shortlistedCount < 50
    ? 'bg-emerald-900/60 text-emerald-300 border-emerald-700'
    : shortlistedCount === 50
    ? 'bg-amber-900/60 text-amber-300 border-amber-700'
    : 'bg-red-900/60 text-red-300 border-red-700'

  const handleStatus = useCallback((idx, s) => setStatus(idx, s), [setStatus])
  const handleNote   = useCallback((idx, n) => setNote(idx, n),   [setNote])

  return (
    <div className="flex flex-col h-screen bg-[#0d0f1a]">

      {/* HEADER */}
      <header className="shrink-0 bg-[#11131e] border-b border-[#252a3a] px-5 h-14 flex items-center gap-3 z-20">
        <span className="font-bold text-violet-400 text-sm tracking-tight whitespace-nowrap">
          Architect Hackathon — Finalist Evaluation
        </span>

        <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${pillClass} whitespace-nowrap`}>
          Shortlisted: {shortlistedCount} / 50
        </span>

        <div className="flex-1" />

        <div className="relative flex-shrink-0 w-64">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" width="14" height="14" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd"/>
          </svg>
          <input
            type="text"
            placeholder="Search team, project, pitch…"
            onChange={onSearch}
            className="w-full bg-[#1c1f2e] border border-[#252a3a] focus:border-violet-600 rounded-lg pl-9 pr-3 py-1.5 text-sm text-slate-200 placeholder-slate-600 outline-none transition-colors"
          />
        </div>

        <button
          onClick={() => exportCsv(evals, true)}
          className="text-xs font-medium px-3 py-1.5 rounded-lg border border-emerald-700 text-emerald-400 hover:bg-emerald-950 transition-colors whitespace-nowrap"
        >
          Export Shortlist CSV
        </button>
        <button
          onClick={() => exportCsv(evals, false)}
          className="text-xs font-medium px-3 py-1.5 rounded-lg bg-violet-700 hover:bg-violet-600 text-white transition-colors whitespace-nowrap"
        >
          Export All CSV
        </button>
      </header>

      {/* TOOLBAR */}
      <div className="shrink-0 bg-[#13151f] border-b border-[#252a3a] px-5 h-11 flex items-center gap-1">
        {FILTERS.map(f => {
          const count = f === 'all' ? data.length : counts[f]
          const active = filter === f
          return (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-xs font-medium px-3 py-1.5 rounded-md transition-colors capitalize ${
                active
                  ? 'bg-violet-700 text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
              }`}
            >
              {f} <span className={`ml-1 ${active ? 'text-violet-200' : 'text-slate-500'}`}>{count}</span>
            </button>
          )
        })}

        <div className="flex-1" />

        <label className="text-xs text-slate-500 mr-2">Sort:</label>
        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          className="bg-[#1c1f2e] border border-[#252a3a] text-slate-300 text-xs rounded-md px-2 py-1.5 outline-none focus:border-violet-600"
        >
          {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {/* CARDS */}
      <main className="flex-1 overflow-y-auto px-5 py-4">
        {indices.length === 0 ? (
          <div className="text-center text-slate-500 mt-20 text-sm">No submissions match your filters.</div>
        ) : (
          <div className="flex flex-col gap-3 max-w-5xl mx-auto pb-8">
            {indices.map(i => (
              <SubmissionCard
                key={i}
                index={i}
                row={data[i]}
                evalData={getEval(i)}
                onStatus={handleStatus}
                onNote={handleNote}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
