import { useState, useCallback } from 'react'

const FIELDS = {
  pitch:    'Short Elevator Pitch (3-4 lines)',
  pain:     'What specific "pain point" does this solve? (Explain the real-world scenario where this app saves time or money.)',
  user:     'Who is the primary user? (e.g., HR Manager, Ops Lead, Founder)',
  impact:   'Quantify the Impact. (If a company used this tomorrow, how many hours per week would it save? How does it improve their current process?)',
  video:    'A 2-3 min video (Loom, Drive, or YouTube) showcasing the end-to-end solution.',
  url:      'Live Deployed URL:',
  appId:    'App ID: Paste the App ID from the URL (ensure to only put the ID).',
}

function isUrl(s) {
  try { new URL(s); return true } catch { return false }
}

function Collapsible({ text, maxLen = 140 }) {
  const [open, setOpen] = useState(false)
  if (!text || text.length <= maxLen) return <span className="text-slate-300 text-sm leading-relaxed">{text || '—'}</span>
  return (
    <span className="text-slate-300 text-sm leading-relaxed">
      {open ? text : text.slice(0, maxLen) + '…'}
      {' '}
      <button
        onClick={() => setOpen(o => !o)}
        className="text-violet-400 hover:text-violet-300 text-xs font-medium transition-colors"
      >
        {open ? 'less' : 'more'}
      </button>
    </span>
  )
}

function CopyChip({ value }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(value).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }
  return (
    <button
      onClick={copy}
      title="Copy App ID"
      className="font-mono text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded border border-slate-600 transition-colors"
    >
      {copied ? '✓ copied' : value || '—'}
    </button>
  )
}

const STATUS_OPTS = [
  { key: 'shortlisted', label: '✓ Shortlist', active: 'bg-emerald-600 text-white border-emerald-500', inactive: 'bg-transparent text-emerald-400 border-emerald-700 hover:bg-emerald-950' },
  { key: 'rejected',   label: '✗ Reject',    active: 'bg-red-600 text-white border-red-500',     inactive: 'bg-transparent text-red-400 border-red-800 hover:bg-red-950' },
  { key: 'pending',    label: '? Pending',   active: 'bg-slate-600 text-white border-slate-500',  inactive: 'bg-transparent text-slate-400 border-slate-700 hover:bg-slate-800' },
]

export default function SubmissionCard({ row, index, evalData, onStatus, onNote }) {
  const { status, note } = evalData
  const [localNote, setLocalNote] = useState(note)

  const handleNoteBlur = useCallback(() => {
    onNote(index, localNote)
  }, [index, localNote, onNote])

  const url = row[FIELDS.url]
  const video = row[FIELDS.video]
  const appId = row[FIELDS.appId]

  const borderColor = status === 'shortlisted' ? 'border-l-emerald-500' : status === 'rejected' ? 'border-l-red-700' : 'border-l-slate-700'
  const opacity = status === 'rejected' ? 'opacity-55' : 'opacity-100'

  return (
    <div className={`card-enter bg-[#1c1f2e] border border-[#252a3a] border-l-4 ${borderColor} ${opacity} rounded-xl p-5 transition-opacity`}>
      {/* Top row */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-start gap-3 min-w-0">
          <span className="text-slate-600 text-sm font-mono pt-0.5 shrink-0">#{index + 1}</span>
          <div className="min-w-0">
            <h3 className="font-semibold text-white text-base leading-tight truncate">{row['Team Name'] || '—'}</h3>
            <p className="text-violet-400 text-sm mt-0.5 truncate">{row['Project Title'] || '—'}</p>
          </div>
        </div>

        {/* Links */}
        <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
          {url && isUrl(url) && (
            <a href={url} target="_blank" rel="noreferrer"
              className="text-xs text-sky-400 hover:text-sky-300 border border-sky-800 hover:border-sky-600 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap">
              Live App ↗
            </a>
          )}
          {video && isUrl(video) && (
            <a href={video} target="_blank" rel="noreferrer"
              className="text-xs text-amber-400 hover:text-amber-300 border border-amber-800 hover:border-amber-600 px-2.5 py-1 rounded-full transition-colors whitespace-nowrap">
              Video ↗
            </a>
          )}
          {appId && <CopyChip value={appId} />}
        </div>
      </div>

      {/* Info grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-3 mb-4">
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Elevator Pitch</p>
          <Collapsible text={row[FIELDS.pitch]} />
        </div>
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Pain Point</p>
          <Collapsible text={row[FIELDS.pain]} />
        </div>
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Primary User</p>
          <span className="text-slate-300 text-sm bg-slate-800 px-2 py-0.5 rounded border border-slate-700 inline-block">
            {row[FIELDS.user] || '—'}
          </span>
        </div>
        <div>
          <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Impact</p>
          <Collapsible text={row[FIELDS.impact]} />
        </div>
        {video && !isUrl(video) && (
          <div className="md:col-span-2">
            <p className="text-slate-500 text-xs uppercase tracking-wider mb-1">Video Note</p>
            <span className="text-slate-400 text-sm italic">{video}</span>
          </div>
        )}
      </div>

      {/* Evaluation bar */}
      <div className="border-t border-[#252a3a] pt-3 flex flex-col sm:flex-row gap-3 items-start">
        <div className="flex gap-2 shrink-0">
          {STATUS_OPTS.map(opt => (
            <button
              key={opt.key}
              onClick={() => onStatus(index, opt.key === status ? 'pending' : opt.key)}
              className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-all ${status === opt.key ? opt.active : opt.inactive}`}
            >
              {opt.label}
            </button>
          ))}
        </div>
        <textarea
          value={localNote}
          onChange={e => setLocalNote(e.target.value)}
          onBlur={handleNoteBlur}
          placeholder="Notes… (auto-saved)"
          rows={1}
          className="flex-1 w-full bg-[#12141f] text-slate-300 text-sm placeholder-slate-600 border border-[#252a3a] focus:border-violet-600 rounded-lg px-3 py-1.5 resize-none outline-none transition-colors min-h-[34px]"
        />
      </div>
    </div>
  )
}
