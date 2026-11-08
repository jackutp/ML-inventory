import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import ProtectedRoute from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Inventario from './pages/Inventario'
import Pronosticos from './pages/Pronosticos'
import Reposicion from './pages/Reposicion'
import Alertas from './pages/Alertas'
import Auditoria from './pages/Auditoria'
import NotFound from './pages/NotFound'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />

          <Route element={<ProtectedRoute permission="inventory:read" />}>
            <Route path="inventario" element={<Inventario />} />
          </Route>

          <Route element={<ProtectedRoute permission="forecast:read" />}>
            <Route path="pronosticos" element={<Pronosticos />} />
          </Route>

          <Route element={<ProtectedRoute permission="orders:read" />}>
            <Route path="reposicion" element={<Reposicion />} />
          </Route>

          <Route element={<ProtectedRoute permission="alerts" />}>
            <Route path="alertas" element={<Alertas />} />
          </Route>

          <Route element={<ProtectedRoute permission="audit:read" />}>
            <Route path="auditoria" element={<Auditoria />} />
          </Route>
        </Route>
      </Route>

      <Route path="/404" element={<NotFound />} />
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}
