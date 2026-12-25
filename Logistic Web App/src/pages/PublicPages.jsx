import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, PackageCheck, ShieldCheck, Zap, Search } from 'lucide-react'
import { Button, Loading, ConfigNotice } from '../components/common'
import { publicTrack } from '../services/shipmentService'
import { isSupabaseConfigured } from '../lib/supabase'

export function Home() {
  const [id, setId] = useState('')
  const navigate = useNavigate()
  function track(e) { e.preventDefault(); if (id.trim()) navigate(`/track/${id.trim().toUpperCase()}`) }
  return <main>
    <section className="bg-navy px-4 py-16 text-white lg:py-24"><div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-2 lg:items-center">
      <div><p className="mb-4 font-bold text-blue-300">Pakistan-focused logistics control</p><h1 className="text-4xl font-black leading-tight lg:text-6xl">Your parcel.<br />Your time.<br /><span className="text-blue-400">Your control.</span></h1><p className="mt-6 max-w-xl text-lg text-slate-300">Transparent booking, clear shipment updates and delivery choices in one simple experience.</p><div className="mt-8 flex gap-3"><Link to="/register"><Button>Start shipping</Button></Link><Link to="/track"><Button variant="secondary" className="bg-transparent text-white">Track parcel</Button></Link></div></div>
      <form onSubmit={track} className="card p-6 text-slate-900"><p className="text-sm font-bold text-raasta">QUICK TRACK</p><h2 className="mt-2 text-2xl font-bold">Where is your parcel?</h2><div className="mt-5 flex gap-2"><input className="field" value={id} onChange={(e) => setId(e.target.value)} placeholder="RST-123456" /><Button>Track</Button></div><p className="mt-3 text-xs text-slate-500">Enter the tracking ID from your booking receipt.</p></form>
    </div></section>
    <section id="services" className="mx-auto max-w-7xl px-4 py-16"><h2 className="text-center text-3xl font-black">Control at every step</h2><div className="mt-10 grid gap-5 md:grid-cols-3">{[[ShieldCheck,'Transparent Pricing','See the full demo fee breakdown before booking.'],[Zap,'Delivery Control','Request a suitable delivery date and time window.'],[PackageCheck,'Verified Updates','Status notes and failed attempts stay in shipment history.']].map(([Icon,t,d]) => <div key={t} className="card p-6"><Icon className="text-raasta" /><h3 className="mt-4 text-xl font-bold">{t}</h3><p className="mt-2 text-slate-500">{d}</p></div>)}</div></section>
  </main>
}

export function Track() {
  const [ids, setIds] = useState('')
  const [results, setResults] = useState([])
  const [error,setError]=useState('')
  const [loading,setLoading]=useState(false)
  async function search(e){
    e.preventDefault(); setError(''); setLoading(true)
    const list=[...new Set(ids.split(/[,\n]/).map(v=>v.trim().toUpperCase()).filter(Boolean))]
    if(!list.length) {setError('Enter at least one tracking ID.');setLoading(false);return}
    if(list.length>5){setError('Track up to 5 IDs at a time.');setLoading(false);return}
    try{setResults((await Promise.all(list.map(publicTrack))).filter(Boolean))}catch(err){setError(err.message)}finally{setLoading(false)}
  }
  return <main className="page px-4 py-16"><div className="mx-auto max-w-2xl text-center"><Search className="mx-auto text-raasta" size={42}/><h1 className="mt-4 text-3xl font-black">Track shipments</h1><p className="mt-2 text-slate-500">Enter up to 5 tracking IDs separated by commas or new lines.</p>{!isSupabaseConfigured&&<div className="mt-5"><ConfigNotice/></div>}<form onSubmit={search} className="mt-8"><textarea className="field" rows="4" value={ids} onChange={(e)=>setIds(e.target.value)} placeholder="RST-482910&#10;RST-482911"/><Button className="mt-3" disabled={loading}>{loading?'Tracking...':'Track shipments'}</Button></form>{error&&<p className="mt-4 text-red-600">{error}</p>}<div className="mt-8 space-y-3">{results.map(r=><Link key={r.tracking_id} to={`/track/${r.tracking_id}`} className="card flex items-center justify-between p-4 text-left"><div><p className="font-bold text-raasta">{r.tracking_id}</p><p className="text-sm text-slate-500">{r.origin_city} → {r.destination_city}</p></div><span className="status bg-blue-100 text-blue-700">{r.status}</span></Link>)}</div></div></main>
}

export function TrackingDetails() {
  const { trackingId } = useParams()
  const [result, setResult] = useState({ trackingId: '', loading: true, data: null, error: '' })
  useEffect(() => {
    publicTrack(trackingId)
      .then((data) => setResult({ trackingId, loading: false, data, error: '' }))
      .catch((e) => setResult({ trackingId, loading: false, data: null, error: e.message }))
  }, [trackingId])
  const loading = result.trackingId !== trackingId || result.loading
  const data = result.data
  const error = result.error
  if (loading) return <Loading label="Checking tracking ID..." />
  if (!isSupabaseConfigured) return <div className="page px-4 py-12"><ConfigNotice /></div>
  if (error) return <div className="page px-4 py-12 text-center text-red-600">{error}</div>
  if (!data) return <div className="page px-4 py-16 text-center"><h1 className="text-2xl font-bold">No shipment found</h1><p className="mt-2 text-slate-500">Check the tracking ID and try again.</p><Link to="/track" className="mt-6 inline-block text-raasta">Try another ID</Link></div>
  const steps = ['Pending','Picked Up','In Transit','Out for Delivery','Delivered']
  const current = Math.max(0, steps.indexOf(data.status))
  return <main className="page px-4 py-12"><div className="mx-auto max-w-3xl card p-6"><div className="flex justify-between"><div><p className="text-sm text-slate-500">Tracking ID</p><h1 className="text-2xl font-black">{data.tracking_id}</h1></div><span className="status bg-blue-100 text-blue-700">{data.status}</span></div><div className="mt-8 grid grid-cols-5 gap-1">{steps.map((step,i)=><div key={step}><div className={`h-2 rounded ${i<=current?'bg-raasta':'bg-slate-200'}`}/><p className="mt-2 text-[10px] text-slate-500">{step}</p></div>)}</div><div className="mt-8 grid gap-4 sm:grid-cols-3"><div><p className="text-xs text-slate-500">Route</p><p className="font-bold">{data.origin_city} → {data.destination_city}</p></div><div><p className="text-xs text-slate-500">Service</p><p className="font-bold">{data.service_type}</p></div><div><p className="text-xs text-slate-500">Booked</p><p className="font-bold">{new Date(data.created_at).toLocaleDateString()}</p></div></div><div className="mt-8"><h2 className="font-bold">Safe activity</h2>{(data.events || []).map((e,i)=><div key={i} className="mt-4 border-l-2 border-blue-300 pl-4"><p className="font-semibold">{e.status}</p><p className="text-sm text-slate-500">{e.note}</p></div>)}</div></div></main>
}

export function NotFound() {
  return <main className="page grid place-items-center px-4 text-center"><div><p className="text-6xl font-black text-blue-100">404</p><h1 className="mt-2 text-2xl font-bold">Page not found</h1><Link to="/" className="mt-6 inline-flex items-center gap-2 text-raasta">Return home <ArrowRight size={18}/></Link></div></main>
}
