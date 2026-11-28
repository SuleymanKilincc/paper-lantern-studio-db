import { useEffect, useState } from 'react'

// Which days this visitor has finished: a lit lantern per day. Kept in this browser only.

const KEY = 'paper-lantern:done'
const EVENT = 'paper-lantern:progress'

function read(): Set<number> {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return new Set(Array.isArray(raw) ? raw.filter(n => Number.isInteger(n)) : [])
  } catch {
    return new Set()
  }
}

export function useProgress() {
  const [done, setDone] = useState<Set<number>>(read)

  useEffect(() => {
    const sync = () => setDone(read())
    window.addEventListener(EVENT, sync)
    window.addEventListener('storage', sync) // other tabs
    return () => {
      window.removeEventListener(EVENT, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])

  const toggle = (day: number) => {
    const next = read()
    if (next.has(day)) next.delete(day)
    else next.add(day)
    try {
      localStorage.setItem(KEY, JSON.stringify([...next].sort((a, b) => a - b)))
    } catch {}
    setDone(next)
    window.dispatchEvent(new Event(EVENT))
  }

  return { done, toggle }
}
