import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const ThemeContext = createContext({ dark: true, setDark: () => {}, toggle: () => {} })

export function ThemeProvider({ children }) {
  const [dark, setDark] = useState(() => {
    if (typeof localStorage === 'undefined') return true
    const s = localStorage.getItem('algoviz-theme')
    if (s === 'light') return false
    if (s === 'dark') return true
    return true
  })

  useEffect(() => {
    const root = document.documentElement
    if (dark) root.classList.add('dark')
    else root.classList.remove('dark')
    localStorage.setItem('algoviz-theme', dark ? 'dark' : 'light')
  }, [dark])

  const value = useMemo(
    () => ({
      dark,
      setDark,
      toggle: () => setDark((d) => !d),
    }),
    [dark],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  return useContext(ThemeContext)
}
