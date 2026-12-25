import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Package, Truck, CheckCircle, Clock, Search } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useShipments } from '../context/ShipmentContext'
import { Button, Empty, Loading, StatusBadge } from '../components/common'
import { calculatePrice, formatCurrency } from '../utils/pricing'
import { createDeliveryRequest, createSupportTicket } from '../services/shipmentService'

function Metric({ label, value, Icon }) {
  return <div className="card p-5"><div className="flex items-center justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black">{value}</p></div><Icon className="text-raasta" /></div></div>
}

export function Dashboard() {
  const { user } = useAuth()
  const { shipments, filterStatus, searchQuery, setFilter, setSearchQuery, cancelShipment, isLoading, error } = useShipments()
  const [cancelError,setCancelError]=useState('')
  const filtered = useMemo(() => shipments.filter((s) =>
    (filterStatus === 'All' || s.status === filterStatus) &&
    (`${s.tracking_id} ${s.destination_city}`.toLowerCase().includes(searchQuery.toLowerCase()))
  ), [shipments, filterStatus, searchQuery])
  const metrics = [
    ['Total', shipments.length, Package],
    ['In Transit', shipments.filter((s)=>s.status==='In Transit').length, Truck],
    ['Delivered', shipments.filter((s)=>s.status==='Delivered').length, CheckCircle],
    ['Pending', shipments.filter((s)=>s.status==='Pending').length, Clock],
  ]
  async function cancel(id){ try{await cancelShipment(id)}catch(e){setCancelError(e.message)} }
  if (isLoading) return <Loading />
  if (error) return <div className="card p-6 text-red-600">{error}</div>
  return <div><div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-slate-500">Welcome back</p><h1 className="text-3xl font-black">{user?.profile?.full_name || 'Customer'}</h1></div><Link to="/dashboard/book"><Button>Book a shipment</Button></Link></div>{cancelError&&<p className="mt-4 text-red-600">{cancelError}</p>}<div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(([label,value,Icon]) => <Metric key={label} label={label} value={value} Icon={Icon}/>)}</div><div className="mt-8 card p-5"><div className="flex flex-wrap gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-3 text-slate-400" size={18}/><input className="field pl-10" placeholder="Search tracking or city" value={searchQuery} onChange={(e)=>setSearchQuery(e.target.value)}/></div><select className="field max-w-xs" value={filterStatus} onChange={(e)=>setFilter(e.target.value)}>{['All','Pending','Picked Up','In Transit','Out for Delivery','Delivered','Delivery Failed','Cancelled'].map(v=><option key={v}>{v}</option>)}</select></div><div className="mt-5 space-y-3">{filtered.length ? filtered.map((s)=><div key={s.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"><div><Link to={`/dashboard/shipments/${s.tracking_id}`} className="font-bold text-raasta">{s.tracking_id}</Link><p className="text-sm text-slate-500">{s.origin_city} → {s.destination_city} · {s.service_type}</p></div><div className="flex items-center gap-3"><StatusBadge status={s.status}/>{s.status==='Pending' && <Button variant="secondary" onClick={()=>cancel(s.id)}>Cancel</Button>}</div></div>) : <Empty title="No shipments found" text="Create a shipment or change your filters." action={<Link to="/dashboard/book"><Button>Book shipment</Button></Link>}/>}</div></div></div>
}

const blank = { sender_name:'',sender_phone:'',origin_city:'',sender_address:'',receiver_name:'',receiver_phone:'',destination_city:'',receiver_address:'',category:'Documents',weight_kg:'',service_type:'standard',declared_value:'',cod_amount:'',pickup_date:'',delivery_instructions:'' }

export function Booking({ admin = false }) {
  const { createShipment } = useShipments()
  const [form,setForm] = useState({ ...blank, customer_id: '' })
  const [errors,setErrors] = useState({})
  const [result,setResult] = useState(null)
  const [busy,setBusy] = useState(false)
  const price = calculatePrice(form.weight_kg, form.service_type, form.cod_amount)
  function update(key,value){ setForm({...form,[key]:value}); setErrors({...errors,[key]:''}) }
  function validate(){
    const e={}
    ;['sender_name','sender_phone','origin_city','sender_address','receiver_name','receiver_phone','destination_city','receiver_address','weight_kg'].forEach(k=>{if(!String(form[k]).trim()) e[k]='Required'})
    if(admin && !form.customer_id.trim()) e.customer_id='Customer UUID is required'
    if(!/^03\d{9}$/.test(form.sender_phone.replace(/[- ]/g,''))) e.sender_phone='Use 03XXXXXXXXX'
    if(!/^03\d{9}$/.test(form.receiver_phone.replace(/[- ]/g,''))) e.receiver_phone='Use 03XXXXXXXXX'
    if(Number(form.weight_kg)<=0 || Number(form.weight_kg)>30) e.weight_kg='Enter 0.1 to 30 kg'
    if(Number(form.cod_amount)<0) e.cod_amount='Cannot be negative'
    if(Number(form.declared_value)<0) e.declared_value='Cannot be negative'
    setErrors(e); return !Object.keys(e).length
  }
  async function submit(e){
    e.preventDefault(); if(!validate()) return
    setBusy(true)
    const payload={...form,weight_kg:Number(form.weight_kg),declared_value:Number(form.declared_value)||0,cod_amount:Number(form.cod_amount)||0,price}
    if(!admin) delete payload.customer_id
    try { setResult(await createShipment(payload)) } catch(err){ setErrors({submit:err.message}) } finally { setBusy(false) }
  }
  if(result) return <div className="mx-auto max-w-xl card p-8 text-center"><CheckCircle className="mx-auto text-emerald-500" size={52}/><h1 className="mt-4 text-2xl font-black">Shipment booked</h1><p className="mt-2 text-slate-500">Your tracking ID is</p><p className="mt-2 text-3xl font-black text-raasta">{result.tracking_id}</p><Link to="/dashboard" className="mt-6 inline-block"><Button>View dashboard</Button></Link></div>
  return <div className="mx-auto max-w-5xl"><h1 className="text-3xl font-black">{admin?'Create operations shipment':'Book a shipment'}</h1><p className="mt-2 text-slate-500">Demo rates are shown before confirmation.</p><form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-3"><div className="card p-6 lg:col-span-2">{admin&&<label className="mb-5 block"><span className="label">Customer UUID</span><input className="field" value={form.customer_id} onChange={(e)=>update('customer_id',e.target.value)} />{errors.customer_id&&<span className="text-xs text-red-600">{errors.customer_id}</span>}</label>}<h2 className="text-xl font-bold">Sender & receiver</h2><div className="mt-5 grid gap-4 sm:grid-cols-2">{[
    ['sender_name','Sender name'],['sender_phone','Sender phone'],['origin_city','Sender city'],['sender_address','Sender address'],['receiver_name','Receiver name'],['receiver_phone','Receiver phone'],['destination_city','Receiver city'],['receiver_address','Receiver address']
  ].map(([key,label])=> <label key={key} className={key.endsWith('address')?'sm:col-span-2':''}><span className="label">{label}</span><input className="field" value={form[key]} onChange={(e)=>update(key,e.target.value)} />{errors[key]&&<span className="text-xs text-red-600">{errors[key]}</span>}</label>)}</div><h2 className="mt-8 text-xl font-bold">Parcel</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label><span className="label">Category</span><select className="field" value={form.category} onChange={(e)=>update('category',e.target.value)}>{['Documents','Clothing','Electronics','Fragile','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label><span className="label">Weight (kg)</span><input className="field" type="number" step=".1" value={form.weight_kg} onChange={(e)=>update('weight_kg',e.target.value)} />{errors.weight_kg&&<span className="text-xs text-red-600">{errors.weight_kg}</span>}</label><label><span className="label">Service</span><select className="field" value={form.service_type} onChange={(e)=>update('service_type',e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label><label><span className="label">Declared value</span><input className="field" type="number" value={form.declared_value} onChange={(e)=>update('declared_value',e.target.value)} />{errors.declared_value&&<span className="text-xs text-red-600">{errors.declared_value}</span>}</label><label><span className="label">COD amount</span><input className="field" type="number" value={form.cod_amount} onChange={(e)=>update('cod_amount',e.target.value)} />{errors.cod_amount&&<span className="text-xs text-red-600">{errors.cod_amount}</span>}</label><label><span className="label">Pickup date</span><input className="field" type="date" value={form.pickup_date} onChange={(e)=>update('pickup_date',e.target.value)} /></label><label className="sm:col-span-2"><span className="label">Delivery instructions</span><textarea className="field" value={form.delivery_instructions} onChange={(e)=>update('delivery_instructions',e.target.value)} /></label></div></div><aside className="card h-fit p-6"><h2 className="text-xl font-bold">Price breakdown</h2><div className="mt-5 space-y-3 text-sm"><p className="flex justify-between"><span>Base fee</span><b>{formatCurrency(price.baseFee)}</b></p><p className="flex justify-between"><span>Extra weight</span><b>{formatCurrency(price.weightFee)}</b></p><p className="flex justify-between"><span>COD handling</span><b>{formatCurrency(price.codFee)}</b></p><p className="flex justify-between border-t pt-3 text-lg"><span>Total</span><b>{formatCurrency(price.total)}</b></p></div><p className="mt-4 text-xs text-slate-500">Demo estimate only. Actual commercial rates require a negotiated rate card.</p>{errors.submit&&<p className="mt-4 text-sm text-red-600">{errors.submit}</p>}<Button className="mt-6 w-full" disabled={busy}>{busy?'Booking...':'Confirm booking'}</Button></aside></form></div>
}

export function ShipmentDetails() {
  const { trackingId } = useParams()
  const { shipments } = useShipments()
  const shipment = shipments.find((s)=>s.tracking_id===trackingId)
  const [request,setRequest] = useState({preferred_date:'',time_window:'Morning',note:''})
  const [message,setMessage] = useState('')
  async function requestChange(e){ e.preventDefault(); try { await createDeliveryRequest({shipment_id:shipment.id,preferred_date:request.preferred_date,time_window:request.time_window,note:request.note,status:'Pending Review'}); setMessage('Delivery request submitted for admin review.') } catch(err){ setMessage(err.message) } }
  if(!shipment) return <Empty title="Shipment not found" text="It may not be in your account."/>
  return <div className="mx-auto max-w-4xl"><div className="flex flex-wrap justify-between gap-3"><div><p className="text-slate-500">Shipment detail</p><h1 className="text-3xl font-black">{shipment.tracking_id}</h1></div><StatusBadge status={shipment.status}/></div><div className="mt-8 grid gap-6 md:grid-cols-2"><div className="card p-6"><h2 className="font-bold">Route</h2><p className="mt-3 text-xl">{shipment.origin_city} → {shipment.destination_city}</p><p className="mt-2 text-sm text-slate-500">Service: {shipment.service_type}</p></div><div className="card p-6"><h2 className="font-bold">Price</h2><p className="mt-3 text-2xl font-black">{formatCurrency(shipment.total_shipping_charge)}</p></div></div><div className="mt-6 card p-6"><h2 className="text-xl font-bold">Shipment activity</h2><div className="mt-5 space-y-4">{(shipment.shipment_events||[]).map(e=><div key={e.id} className="border-l-2 border-blue-300 pl-4"><p className="font-semibold">{e.status}</p><p className="text-sm text-slate-500">{e.note}</p><p className="text-xs text-slate-400">{new Date(e.created_at).toLocaleString()}</p></div>)}</div></div>{['Pending','Picked Up','In Transit','Out for Delivery'].includes(shipment.status)&&<form onSubmit={requestChange} className="mt-6 card p-6"><h2 className="text-xl font-bold">Request delivery change</h2><div className="mt-4 grid gap-4 sm:grid-cols-2"><label><span className="label">Preferred date</span><input className="field" type="date" value={request.preferred_date} onChange={(e)=>setRequest({...request,preferred_date:e.target.value})} required/></label><label><span className="label">Time window</span><select className="field" value={request.time_window} onChange={(e)=>setRequest({...request,time_window:e.target.value})}><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label></div><label className="mt-4 block"><span className="label">Note</span><textarea className="field" value={request.note} onChange={(e)=>setRequest({...request,note:e.target.value})}/></label><Button className="mt-4">Submit request</Button>{message&&<p className="mt-3 text-sm text-raasta">{message}</p>}</form>}<div className="mt-6"><Link to="/dashboard/support"><Button variant="secondary">Create support ticket</Button></Link></div></div>
}

export function Support() {
  const { shipments } = useShipments()
  const [form,setForm]=useState({shipment_id:'',category:'Delay',description:''})
  const [message,setMessage]=useState('')
  async function submit(e){ e.preventDefault(); try { const ticket=await createSupportTicket({...form,status:'Open'}); setMessage(`Ticket created: ${ticket.ticket_number}`) } catch(err){setMessage(err.message)} }
  return <div className="mx-auto max-w-xl card p-6"><h1 className="text-2xl font-black">Create support ticket</h1><form onSubmit={submit} className="mt-6 space-y-4"><label><span className="label">Shipment</span><select className="field" value={form.shipment_id} onChange={(e)=>setForm({...form,shipment_id:e.target.value})} required><option value="">Select shipment</option>{shipments.map(s=><option key={s.id} value={s.id}>{s.tracking_id}</option>)}</select></label><label><span className="label">Category</span><select className="field" value={form.category} onChange={(e)=>setForm({...form,category:e.target.value})}>{['Delay','Damaged Parcel','Missing Parcel','Incorrect Status','COD/Payment','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label><span className="label">Description</span><textarea className="field" rows="5" value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} required/></label><Button>Submit ticket</Button>{message&&<p className="text-sm text-raasta">{message}</p>}</form></div>
}
