import { useState, useCallback } from 'react'
import defaultEvals from './defaultEvals.json'

const STORAGE_KEY = 'hackathon_eval_v2'

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && Object.keys(saved).length > 0) return saved
  } catch {}
  // First visit — seed from the pre-saved shortlist
  localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultEvals))
  return defaultEvals
}

export function useEvals() {
  const [evals, setEvals] = useState(load)

  const setStatus = useCallback((idx, status) => {
    setEvals(prev => {
      const next = { ...prev, [idx]: { ...prev[idx], status } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const setNote = useCallback((idx, note) => {
    setEvals(prev => {
      const next = { ...prev, [idx]: { ...prev[idx], note } }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const getEval = useCallback((idx) => ({
    status: evals[idx]?.status || 'pending',
    note: evals[idx]?.note || '',
  }), [evals])

  const shortlistedCount = Object.values(evals).filter(e => e?.status === 'shortlisted').length

  return { getEval, setStatus, setNote, shortlistedCount, evals }
}
