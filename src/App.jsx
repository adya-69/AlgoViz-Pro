import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { Navbar } from './components/Navbar.jsx'
import { Home } from './pages/Home.jsx'
import { SortingPage } from './pages/SortingPage.jsx'
import { PathfindingPage } from './pages/PathfindingPage.jsx'
import { ComplexityPage } from './pages/ComplexityPage.jsx'
import { DPPage } from './pages/DPPage.jsx'
import { RacePage } from './pages/RacePage.jsx'

function Layout() {
  return (
    <div className="min-h-screen text-slate-800 dark:text-slate-100">
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/sorting" element={<SortingPage />} />
          <Route path="/pathfinding" element={<PathfindingPage />} />
          <Route path="/complexity" element={<ComplexityPage />} />
          <Route path="/dp" element={<DPPage />} />
          <Route path="/race" element={<RacePage />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    </ThemeProvider>
  )
}
