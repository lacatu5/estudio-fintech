import * as React from "react"

const CONSULTA = "(max-width: 767px)"
const escucha = (f: () => void) => {
  const m = window.matchMedia(CONSULTA)
  m.addEventListener("change", f)
  return () => m.removeEventListener("change", f)
}

export function useIsMobile() {
  return React.useSyncExternalStore(escucha, () => window.matchMedia(CONSULTA).matches, () => false)
}
