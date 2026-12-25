import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, ConfigNotice } from '../components/common'
import { isSupabaseConfigured } from '../lib/supabase'

export function Login() {
  const { login, error, isLoading } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault(); setMessage('')
    try { const profile = await login(form); navigate(profile?.profile?.role === 'admin' ? '/admin' : '/dashboard') } catch (err) { setMessage(err.message) }
  }
  return <main className="page grid place-items-center px-4 py-12"><div className="card w-full max-w-md p-6"><h1 className="text-2xl font-black">Welcome back</h1><p className="mt-2 text-slate-500">Sign in to manage your shipments.</p>{!isSupabaseConfigured && <div className="mt-5"><ConfigNotice /></div>}<form onSubmit={submit} className="mt-6 space-y-4"><label><span className="label">Email</span><input className="field" type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} required/></label><label><span className="label">Password</span><input className="field" type="password" value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} required/></label>{(message || error) && <p className="text-sm text-red-600">{message || error}</p>}<Button className="w-full" disabled={isLoading}>{isLoading?'Signing in...':'Sign in'}</Button></form><p className="mt-5 text-center text-sm">No account? <Link className="text-raasta" to="/register">Register</Link></p></div></main>
}

export function Register() {
  const { register, error, isLoading } = useAuth()
  const [form, setForm] = useState({ name:'', email:'', phone:'', password:'', confirm:'' })
  const [message, setMessage] = useState('')
  const navigate = useNavigate()
  async function submit(e) {
    e.preventDefault(); setMessage('')
    if (form.password !== form.confirm) return setMessage('Passwords do not match.')
    if (form.password.length < 8) return setMessage('Password must contain at least 8 characters.')
    try {
      const result = await register(form)
      if (result?.needsConfirmation) setMessage('Account created. Check your email to confirm before signing in.')
      else navigate('/dashboard')
    } catch (err) { setMessage(err.message) }
  }
  return <main className="page grid place-items-center px-4 py-12"><div className="card w-full max-w-lg p-6"><h1 className="text-2xl font-black">Create customer account</h1><p className="mt-2 text-slate-500">Registration always creates a customer role.</p>{!isSupabaseConfigured && <div className="mt-5"><ConfigNotice /></div>}<form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">{[['name','Full name','text'],['email','Email','email'],['phone','Phone','tel'],['password','Password','password'],['confirm','Confirm password','password']].map(([key,label,type]) => <label key={key} className={key==='confirm'?'sm:col-span-2':''}><span className="label">{label}</span><input className="field" type={type} value={form[key]} onChange={(e)=>setForm({...form,[key]:e.target.value})} required/></label>)}</form>{(message || error) && <p className="mt-4 text-sm text-red-600">{message || error}</p>}<Button className="mt-5 w-full" onClick={submit} disabled={isLoading}>{isLoading?'Creating account...':'Create account'}</Button><p className="mt-5 text-center text-sm">Already registered? <Link className="text-raasta" to="/login">Login</Link></p></div></main>
}
