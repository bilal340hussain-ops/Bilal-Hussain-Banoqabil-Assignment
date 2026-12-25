import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DashboardLayout, PublicLayout } from '../components/Layout'
import { Loading } from '../components/common'
import { Home, NotFound, Track, TrackingDetails } from '../pages/PublicPages'
import { Login, Register } from '../pages/AuthPages'
import { Booking, Dashboard, ShipmentDetails, Support } from '../pages/CustomerPages'
import { AdminDashboard, AdminShipments, AdminSupport, CodLedger } from '../pages/AdminPages'

function GuestRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return <Loading />
  if (isAuthenticated) return <Navigate to={user?.profile?.role === 'admin' ? '/admin' : '/dashboard'} replace />
  return <Outlet />
}

function PrivateRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  if (isLoading) return <Loading />
  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />
}

function AdminRoute() {
  const { isAuthenticated, isLoading, user } = useAuth()
  if (isLoading) return <Loading />
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return user?.profile?.role === 'admin' ? <Outlet /> : <Navigate to="/dashboard" replace />
}

export default function App() {
  return <Routes>
    <Route element={<PublicLayout />}>
      <Route path="/" element={<Home />} />
      <Route path="/track" element={<Track />} />
      <Route path="/track/:trackingId" element={<TrackingDetails />} />
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
      </Route>
    </Route>
    <Route element={<PrivateRoute />}>
      <Route element={<DashboardLayout />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/dashboard/book" element={<Booking />} />
        <Route path="/dashboard/shipments/:trackingId" element={<ShipmentDetails />} />
        <Route path="/dashboard/support" element={<Support />} />
      </Route>
    </Route>
    <Route element={<AdminRoute />}>
      <Route element={<DashboardLayout admin />}>
        <Route path="/dashboard/new" element={<Booking admin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/shipments" element={<AdminShipments />} />
        <Route path="/admin/support" element={<AdminSupport />} />
        <Route path="/admin/cod" element={<CodLedger />} />
      </Route>
    </Route>
    <Route path="*" element={<PublicLayout />}>
      <Route path="*" element={<NotFound />} />
    </Route>
  </Routes>
}
