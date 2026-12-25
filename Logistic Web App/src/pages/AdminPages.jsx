import { useEffect, useMemo, useState } from 'react'
import { Package, Clock, Truck, CheckCircle, DollarSign } from 'lucide-react'
import { useShipments } from '../context/ShipmentContext'
import { Button, ConfirmDialog, Empty, Loading, StatusBadge } from '../components/common'
import { addDeliveryAttempt, listCodLedger, listDeliveryRequests, listSupportTickets, resolveDeliveryRequest, resolveTicket } from '../services/shipmentService'
import { formatCurrency } from '../utils/pricing'

function Metric({ label, value, Icon }) {
  return <div className="card p-5"><div className="flex justify-between"><div><p className="text-sm text-slate-500">{label}</p><p className="mt-2 text-3xl font-black">{value}</p></div><Icon className="text-raasta"/></div></div>
}

export function AdminDashboard() {
  const { shipments, updateShipmentStatus, deleteShipment, isLoading, error } = useShipments()
  const [selected,setSelected]=useState(null)
  const [status,setStatus]=useState('In Transit')
  const [note,setNote]=useState('')
  const [failedReason,setFailedReason]=useState('')
  const [attempt,setAttempt]=useState({outcome:'Recipient Unavailable',reason:'',public_summary:''})
  const [deleteId,setDeleteId]=useState(null)
  const [message,setMessage]=useState('')
  const [search,setSearch]=useState('')
  const [statusFilter,setStatusFilter]=useState('All')
  const filtered=useMemo(()=>shipments.filter(s=>(statusFilter==='All'||s.status===statusFilter)&&`${s.tracking_id} ${s.origin_city} ${s.destination_city}`.toLowerCase().includes(search.toLowerCase())),[shipments,search,statusFilter])
  const metrics=[
    ['Total Shipments',shipments.length,Package],['Pending',shipments.filter(s=>s.status==='Pending').length,Clock],['In Transit',shipments.filter(s=>s.status==='In Transit').length,Truck],['Delivered',shipments.filter(s=>s.status==='Delivered').length,CheckCircle],['Demo Revenue',formatCurrency(shipments.reduce((sum,s)=>sum+Number(s.total_shipping_charge||0),0)),DollarSign]
  ]
  async function saveStatus(e){
    e.preventDefault()
    try { await updateShipmentStatus(selected.id,status,note,status==='Delivery Failed'?failedReason:null); setMessage('Status updated and activity appended.'); setSelected(null); setNote('') } catch(err){setMessage(err.message)}
  }
  async function saveAttempt(e){
    e.preventDefault()
    try { await addDeliveryAttempt({shipment_id:selected.id,outcome:attempt.outcome,reason:attempt.reason,public_summary:attempt.public_summary||'Delivery could not be completed. A new attempt can be arranged.'}); setMessage('Delivery attempt recorded.'); setSelected(null) } catch(err){setMessage(err.message)}
  }
  if(isLoading) return <Loading/>
  if(error) return <div className="card p-6 text-red-600">{error}</div>
  return <div><h1 className="text-3xl font-black">Operations overview</h1><p className="mt-2 text-slate-500">Demo shipping revenue only — not COD parcel value.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{metrics.map(([label,value,Icon])=><Metric key={label} label={label} value={value} Icon={Icon}/>)}</div>{message&&<p className="mt-5 text-sm text-raasta">{message}</p>}<div className="mt-8 card p-5"><h2 className="text-xl font-bold">Shipment operations</h2><div className="mt-5 flex flex-wrap gap-3"><input className="field flex-1" placeholder="Search tracking or city" value={search} onChange={(e)=>setSearch(e.target.value)}/><select className="field max-w-xs" value={statusFilter} onChange={(e)=>setStatusFilter(e.target.value)}>{['All','Pending','Picked Up','In Transit','Out for Delivery','Delivered','Delivery Failed','Rescheduled','Returned to Sender','Cancelled'].map(v=><option key={v}>{v}</option>)}</select></div><div className="mt-5 overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="border-b text-slate-500"><th className="p-3">Tracking</th><th>Route</th><th>Status</th><th>Customer</th><th>Actions</th></tr></thead><tbody>{filtered.map(s=><tr key={s.id} className="border-b"><td className="p-3 font-bold">{s.tracking_id}</td><td>{s.origin_city} → {s.destination_city}</td><td><StatusBadge status={s.status}/></td><td>{s.customer_id}</td><td><div className="flex gap-2"><Button variant="secondary" onClick={()=>setSelected(s)}>Manage</Button><Button variant="danger" onClick={()=>setDeleteId(s.id)}>Delete</Button></div></td></tr>)}</tbody></table>{!filtered.length&&<Empty title="No shipment records" text="No shipments match your filters."/>}</div></div>
    {selected&&<div className="fixed inset-0 z-40 grid place-items-center bg-slate-950/50 p-4"><div className="card max-h-[90vh] w-full max-w-xl overflow-y-auto p-6"><div className="flex justify-between"><h2 className="text-xl font-bold">Manage {selected.tracking_id}</h2><button onClick={()=>setSelected(null)}>Close</button></div><form onSubmit={saveStatus} className="mt-5 space-y-4"><label><span className="label">Next status</span><select className="field" value={status} onChange={(e)=>setStatus(e.target.value)}>{['Picked Up','In Transit','Out for Delivery','Delivered','Delivery Failed','Rescheduled','Returned to Sender','Cancelled'].map(v=><option key={v}>{v}</option>)}</select></label><label><span className="label">Status note</span><textarea className="field" value={note} onChange={(e)=>setNote(e.target.value)} required/></label>{status==='Delivery Failed'&&<label><span className="label">Failed attempt reason</span><input className="field" value={failedReason} onChange={(e)=>setFailedReason(e.target.value)} required/></label>}<Button>Update status</Button></form><form onSubmit={saveAttempt} className="mt-8 border-t pt-6 space-y-4"><h3 className="font-bold">Record delivery attempt</h3><label><span className="label">Outcome</span><select className="field" value={attempt.outcome} onChange={(e)=>setAttempt({...attempt,outcome:e.target.value})}>{['Recipient Unavailable','Address Issue','Recipient Requested Reschedule','Other'].map(v=><option key={v}>{v}</option>)}</select></label><label><span className="label">Reason</span><input className="field" value={attempt.reason} onChange={(e)=>setAttempt({...attempt,reason:e.target.value})} required/></label><label><span className="label">Public-safe summary</span><input className="field" value={attempt.public_summary} onChange={(e)=>setAttempt({...attempt,public_summary:e.target.value})}/></label><Button variant="secondary">Save attempt</Button></form></div></div>}
    <ConfirmDialog open={Boolean(deleteId)} title="Delete shipment?" text="This removes the shipment and its related records. This action cannot be undone." onCancel={()=>setDeleteId(null)} onConfirm={async()=>{try{await deleteShipment(deleteId);setDeleteId(null)}catch(e){setMessage(e.message);setDeleteId(null)}}}/>
  </div>
}

export function AdminShipments(){ return <AdminDashboard/> }

export function AdminSupport(){
  const [tickets,setTickets]=useState([])
  const [requests,setRequests]=useState([])
  const [response,setResponse]=useState('')
  const [error,setError]=useState('')
  useEffect(()=>{listSupportTickets().then(setTickets).catch((e)=>setError(e.message));listDeliveryRequests().then(setRequests).catch((e)=>setError(e.message))},[])
  async function resolve(id,status){try{await resolveTicket(id,status,response);setTickets(tickets.map(t=>t.id===id?{...t,status,admin_response:response}:t))}catch(e){setError(e.message)}}
  async function resolveRequest(id,status){try{await resolveDeliveryRequest(id,status,response);setRequests(requests.map(r=>r.id===id?{...r,status,admin_response:response}:r))}catch(e){setError(e.message)}}
  return <div><h1 className="text-3xl font-black">Support & delivery requests</h1>{error&&<p className="mt-4 text-red-600">{error}</p>}<div className="mt-8 grid gap-6 lg:grid-cols-2"><div className="card p-5"><h2 className="text-xl font-bold">Support tickets</h2><div className="mt-4 space-y-4">{tickets.map(t=><div key={t.id} className="rounded-xl border p-4"><p className="font-bold">{t.ticket_number} · {t.category}</p><p className="mt-2 text-sm text-slate-500">{t.description}</p><p className="mt-2 text-xs">{t.status}</p></div>)}</div></div><div className="card p-5"><h2 className="text-xl font-bold">Delivery change requests</h2><div className="mt-4 space-y-4">{requests.map(r=><div key={r.id} className="rounded-xl border p-4"><p className="font-bold">{r.preferred_date} · {r.time_window}</p><p className="mt-2 text-sm">{r.note}</p><p className="mt-2 text-xs">{r.status}</p></div>)}</div></div></div><div className="mt-6 card p-5"><label><span className="label">Admin response</span><textarea className="field" value={response} onChange={(e)=>setResponse(e.target.value)}/></label><div className="mt-4 flex flex-wrap gap-2"><Button onClick={()=>tickets[0]&&resolve(tickets[0].id,'Resolved')}>Resolve first ticket</Button><Button variant="secondary" onClick={()=>requests[0]&&resolveRequest(requests[0].id,'Approved')}>Approve first request</Button></div></div></div>
}

export function CodLedger(){
  const [rows,setRows]=useState([])
  const [loading,setLoading]=useState(true)
  const [error,setError]=useState('')
  useEffect(()=>{listCodLedger().then(setRows).catch((e)=>setError(e.message)).finally(()=>setLoading(false))},[])
  if(loading)return <Loading/>
  return <div><h1 className="text-3xl font-black">COD ledger</h1><p className="mt-2 text-slate-500">Demo records only. No real money transfer occurs.</p>{error&&<p className="mt-4 text-red-600">{error}</p>}<div className="mt-8 card overflow-x-auto p-5"><table className="w-full min-w-[700px] text-left text-sm"><thead><tr className="border-b"><th className="p-3">Shipment</th><th>Expected</th><th>Collected</th><th>Collection</th><th>Settlement</th></tr></thead><tbody>{rows.map(r=><tr key={r.id} className="border-b"><td className="p-3">{r.shipment_id}</td><td>{formatCurrency(r.expected_amount)}</td><td>{formatCurrency(r.collected_amount)}</td><td>{r.collection_status}</td><td>{r.settlement_status}</td></tr>)}</tbody></table>{!rows.length&&!error&&<Empty title="No COD records" text="COD entries appear after a shipment with COD is booked."/>}</div></div>
}
