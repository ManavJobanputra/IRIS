import { Routes, Route } from 'react-router-dom'
import { useEffect, lazy, Suspense } from 'react'
import AutomateModal from './components/AutomateModal'
import { useIRISStore } from './store/irisStore'
import { useAuthStore } from './store/authStore'

const StrategyLab = lazy(() => import('./pages/StrategyLab'))
const History = lazy(() => import('./pages/History'))
const HistoryDetail = lazy(() => import('./pages/HistoryDetail'))
const Settings = lazy(() => import('./pages/Settings'))
const Login = lazy(() => import('./pages/Login'))

export default function App() {
  const checkHealth = useIRISStore((s) => s.checkHealth)
  const automateModalOpen = useIRISStore((s) => s.automateModalOpen)
  const { hydrate } = useAuthStore()

  useEffect(() => {
    hydrate()
  }, [hydrate])

  useEffect(() => {
    checkHealth()
    const interval = setInterval(checkHealth, 15000)
    return () => clearInterval(interval)
  }, [checkHealth])

  return (
    <>
      <main style={{ flex: 1 }}>
        <Suspense fallback={<div className="center-box font-mono hint">Loading…</div>}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<StrategyLab />} />
          <Route path="/history" element={<History />} />
          <Route path="/history/:runId" element={<HistoryDetail />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
        </Suspense>
      </main>
      {automateModalOpen && <AutomateModal />}
    </>
  )
}
