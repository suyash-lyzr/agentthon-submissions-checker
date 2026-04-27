import data from './data.json'

function escape(v) {
  const s = String(v ?? '')
  return s.includes(',') || s.includes('"') || s.includes('\n')
    ? `"${s.replace(/"/g, '""')}"`
    : s
}

export function exportCsv(evals, onlyShortlisted = false) {
  const headers = [
    '#', 'Team Name', 'Project Title', 'Elevator Pitch',
    'Live URL', 'App ID', 'Pain Point', 'Primary User', 'Impact', 'Video',
    'Status', 'Notes',
  ]

  const rows = data
    .map((row, i) => {
      const ev = evals[i] || {}
      const status = ev.status || 'pending'
      if (onlyShortlisted && status !== 'shortlisted') return null
      return [
        i + 1,
        row['Team Name'],
        row['Project Title'],
        row['Short Elevator Pitch (3-4 lines)'],
        row['Live Deployed URL:'],
        row['App ID: Paste the App ID from the URL (ensure to only put the ID).'],
        row['What specific "pain point" does this solve? (Explain the real-world scenario where this app saves time or money.)'],
        row['Who is the primary user? (e.g., HR Manager, Ops Lead, Founder)'],
        row['Quantify the Impact. (If a company used this tomorrow, how many hours per week would it save? How does it improve their current process?)'],
        row['A 2-3 min video (Loom, Drive, or YouTube) showcasing the end-to-end solution.'],
        status,
        ev.note || '',
      ].map(escape)
    })
    .filter(Boolean)

  const csv = [headers.map(escape).join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = onlyShortlisted ? 'shortlisted.csv' : 'all_evaluations.csv'
  a.click()
  URL.revokeObjectURL(url)
}
