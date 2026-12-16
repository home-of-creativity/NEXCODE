import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react"
import { resolvePresentation, type Presentation } from "./resolve"

type PresentationValue = {
  presentation: Presentation
  setPresentation: (next: Presentation) => void
}

const PresentationContext = createContext<PresentationValue | null>(null)
const STORAGE_KEY = "premium-presentation"

export function PresentationProvider({ children }: { children: ReactNode }) {
  const [presentation, setPresentationState] = useState<Presentation>(() => {
    const next = resolvePresentation(window.location.search, window.localStorage.getItem(STORAGE_KEY))
    window.localStorage.setItem(STORAGE_KEY, next)
    return next
  })

  const setPresentation = useCallback((next: Presentation) => {
    setPresentationState(next)
    window.localStorage.setItem(STORAGE_KEY, next)
    const url = new URL(window.location.href)
    url.searchParams.set("view", next)
    window.history.replaceState(null, "", url)
    window.scrollTo(0, 0)
  }, [])

  const value = useMemo(() => ({ presentation, setPresentation }), [presentation, setPresentation])
  return <PresentationContext.Provider value={value}>{children}</PresentationContext.Provider>
}

export function usePresentation() {
  const value = useContext(PresentationContext)
  if (!value) throw new Error("usePresentation must be used within PresentationProvider")
  return value
}
