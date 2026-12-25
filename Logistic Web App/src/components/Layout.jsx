import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Menu, X, LogOut, Package, LayoutDashboard, Headphones, MapPinned } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export function PublicLayout() {
  const [open, setOpen] = useState(false)
  const { isAuthenticated, user } = useAuth()
  const role = user?.profile?.role
  return <>
    <nav className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        <Link to="/" className="flex items-center gap-2 text-xl font-black text-navy"><MapPinned className="text-raasta" />RAASTA</Link>
        <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Toggle menu">{open ? <X /> : <Menu />}</button>
        <div className={`${open ? 'flex' : 'hidden'} absolute left-0 top-full w-full flex-col gap-4 border-b bg-white p-5 md:static md:flex md:w-auto md:flex-row md:border-0 md:bg-transparent md:p-0`}>
          <Link to="/track">Track</Link><Link to="/#services">Services</Link>
          {isAuthenticated ? <Link className="font-semibold text-raasta" to={role === 'admin' ? '/admin' : '/dashboard'}>Dashboard</Link> : <><Link to="/login">Login</Link><Link className="rounded-xl bg-raasta px-4 py-2 text-white" to="/register">Get Started</Link></>}
        </div>
      </div>
    </nav>
    <Outlet />
    <footer className="border-t bg-navy px-4 py-10 text-slate-300"><div className="mx-auto max-w-7xl"><p className="font-bold text-white">RAASTA</p><p className="mt-2 text-sm">Every parcel. Every update. Complete control.</p><p className="mt-6 text-xs">Demo logistics platform. No live courier or payment integration.</p></div></footer>
  </>
}

export function DashboardLayout({ admin = false }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const items = admin
    ? [['Overview', '/admin', LayoutDashboard], ['Shipments', '/admin/shipments', Package], ['Support', '/admin/support', Headphones], ['COD Ledger', '/admin/cod', Package]]
    : [['Overview', '/dashboard', LayoutDashboard], ['Book Shipment', '/dashboard/book', Package], ['Support', '/dashboard/support', Headphones]]
  async function handleLogout() { await logout(); navigate('/') }
  return <div className="min-h-screen bg-slate-50">
    <aside className="fixed inset-y-0 left-0 hidden w-64 bg-navy p-5 text-white lg:block">
      <Link to="/" className="flex items-center gap-2 text-xl font-black"><MapPinned className="text-blue-400" />RAASTA</Link>
      <nav className="mt-10 space-y-2">{items.map(([label, to, Icon]) => <NavLink key={to} to={to} end={to === '/dashboard' || to === '/admin'} className={({ isActive }) => `flex items-center gap-3 rounded-xl px-4 py-3 ${isActive ? 'bg-blue-600' : 'hover:bg-white/10'}`}><Icon size={18} />{label}</NavLink>)}</nav>
      <button onClick={handleLogout} className="absolute bottom-6 flex items-center gap-3 text-slate-300"><LogOut size={18} />Logout</button>
    </aside>
    <main className="pb-20 lg:ml-64 lg:pb-0"><header className="border-b bg-white px-4 py-4 lg:px-8"><div className="flex items-center justify-between"><p className="font-bold">{admin ? 'Operations Console' : 'Customer Control Center'}</p><span className="text-sm text-slate-500">{user?.profile?.full_name || user?.email}</span></div></header><div className="p-4 lg:p-8"><Outlet /></div></main>
    <nav className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-white p-2 lg:hidden">{items.map(([label,to,Icon]) => <NavLink key={to} to={to} end={to === '/dashboard' || to === '/admin'} className={({isActive}) => `flex flex-col items-center gap-1 px-3 py-2 text-xs ${isActive?'text-raasta':'text-slate-500'}`}><Icon size={18}/>{label.split(' ')[0]}</NavLink>)}</nav>
  </div>
}
