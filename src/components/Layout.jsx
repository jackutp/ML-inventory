import { useCallback, useState } from 'react'
import { Outlet } from 'react-router-dom'
import { AlertsProvider } from '../context/AlertsContext'
import Sidebar from './Sidebar'
import Topbar from './Topbar'

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const closeSidebar = useCallback(() => setSidebarOpen(false), [])

  return (
    <AlertsProvider>
      <div className="min-h-screen bg-slate-50">
        <Sidebar open={sidebarOpen} onClose={closeSidebar} />
        <div className="lg:pl-[268px]">
          <Topbar onMenu={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <Outlet />
            <footer className="mt-10 flex flex-col gap-2 border-t border-slate-200/70 pt-5 text-[11px] text-ink-400 sm:flex-row sm:items-center sm:justify-between">
              <p>FríoPredict · Proyecto de investigación, Rico Alimentos S.A.C. Arequipa, 2026.</p>
              <p>
                React 18 · TailwindCSS · Chart.js · FastAPI · PostgreSQL 15
              </p>
            </footer>
          </main>
        </div>
      </div>
    </AlertsProvider>
  )
}
