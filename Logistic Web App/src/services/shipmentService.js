import { supabase } from '../lib/supabase'

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured. Add the public environment variables.')
  return supabase
}

export async function createShipment(data) {
  const { data: result, error } = await requireSupabase().rpc('create_shipment', { payload: data })
  if (error) throw error
  return result
}

export async function listShipments() {
  const { data, error } = await requireSupabase()
    .from('shipments')
    .select('*, shipment_events(*)')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function publicTrack(trackingId) {
  const { data, error } = await requireSupabase().rpc('public_track', { tracking_id_input: trackingId })
  if (error) throw error
  return data?.[0] || null
}

export async function updateStatus(id, status, note, failedReason = null) {
  const { data, error } = await requireSupabase().rpc('admin_update_status', {
    shipment_id_input: id,
    status_input: status,
    note_input: note,
    failed_reason_input: failedReason,
  })
  if (error) throw error
  return data
}

export async function cancelShipment(id) {
  const { error } = await requireSupabase().rpc('cancel_own_shipment', { shipment_id_input: id })
  if (error) throw error
}

export async function deleteShipment(id) {
  const { error } = await requireSupabase().rpc('admin_delete_shipment', { shipment_id_input: id })
  if (error) throw error
}

export async function createSupportTicket(payload) {
  const { data, error } = await requireSupabase().from('support_tickets').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function createDeliveryRequest(payload) {
  const { data, error } = await requireSupabase().from('delivery_change_requests').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function listDeliveryRequests() {
  const { data, error } = await requireSupabase().from('delivery_change_requests').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function resolveDeliveryRequest(id, status, response) {
  const { error } = await requireSupabase().from('delivery_change_requests').update({ status, admin_response: response }).eq('id', id)
  if (error) throw error
}

export async function listSupportTickets() {
  const { data, error } = await requireSupabase().from('support_tickets').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function addDeliveryAttempt(payload) {
  const { data, error } = await requireSupabase().from('delivery_attempts').insert(payload).select().single()
  if (error) throw error
  return data
}

export async function listCodLedger() {
  const { data, error } = await requireSupabase().from('cod_ledger').select('*').order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function resolveTicket(id, status, response) {
  const { error } = await requireSupabase().from('support_tickets').update({ status, admin_response: response }).eq('id', id)
  if (error) throw error
}
