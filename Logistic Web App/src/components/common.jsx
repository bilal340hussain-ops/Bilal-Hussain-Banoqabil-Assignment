import { AlertTriangle, LoaderCircle } from 'lucide-react'

export function Button({ children, variant = 'primary', className = '', ...props }) {
  const styles = variant === 'primary'
    ? 'bg-raasta text-white hover:bg-blue-700'
    : variant === 'danger' ? 'bg-red-600 text-white hover:bg-red-700' : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
  return <button className={`rounded-xl px-4 py-3 font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${styles} ${className}`} {...props}>{children}</button>
}

export function StatusBadge({ status }) {
  const color = status === 'Delivered' ? 'bg-emerald-100 text-emerald-700'
    : status === 'Pending' ? 'bg-amber-100 text-amber-700'
      : status === 'Cancelled' || status === 'Returned to Sender' ? 'bg-red-100 text-red-700'
        : 'bg-blue-100 text-blue-700'
  return <span className={`status ${color}`}>{status}</span>
}

export function Loading({ label = 'Loading...' }) {
  return <div className="flex items-center justify-center gap-3 py-12 text-slate-500"><LoaderCircle className="animate-spin" />{label}</div>
}

export function Empty({ title, text, action }) {
  return <div className="card p-8 text-center"><h3 className="text-lg font-bold">{title}</h3><p className="mt-2 text-slate-500">{text}</p>{action && <div className="mt-5">{action}</div>}</div>
}

export function ConfigNotice() {
  return <div className="mx-auto max-w-3xl rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-900"><div className="flex gap-3"><AlertTriangle className="shrink-0" /><p><strong>Supabase setup required.</strong> Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.local, then apply the migration in supabase/migrations.</p></div></div>
}

export function ConfirmDialog({ open, title, text, onConfirm, onCancel }) {
  if (!open) return null
  return <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/50 p-4"><div className="card w-full max-w-sm p-6"><h2 className="text-xl font-bold">{title}</h2><p className="mt-3 text-slate-500">{text}</p><div className="mt-6 flex justify-end gap-3"><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button variant="danger" onClick={onConfirm}>Confirm</Button></div></div></div>
}
