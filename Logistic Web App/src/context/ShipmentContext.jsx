/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { useAuth } from './AuthContext'
import * as service from '../services/shipmentService'

const ShipmentContext = createContext(null)
const initialState = { shipments: [], filterStatus: 'All', searchQuery: '', isLoading: false, error: null }

function reducer(state, action) {
  switch (action.type) {
    case 'SET_SHIPMENTS': return { ...state, shipments: action.payload, isLoading: false, error: null }
    case 'ADD_SHIPMENT': return { ...state, shipments: [action.payload, ...state.shipments] }
    case 'UPDATE_STATUS': return { ...state, shipments: state.shipments.map((s) => s.id === action.payload.id ? { ...s, ...action.payload } : s) }
    case 'CANCEL_SHIPMENT': return { ...state, shipments: state.shipments.map((s) => s.id === action.payload ? { ...s, status: 'Cancelled' } : s) }
    case 'DELETE_SHIPMENT': return { ...state, shipments: state.shipments.filter((s) => s.id !== action.payload) }
    case 'SET_FILTER': return { ...state, filterStatus: action.payload }
    case 'SET_SEARCH_QUERY': return { ...state, searchQuery: action.payload }
    case 'LOADING': return { ...state, isLoading: true, error: null }
    case 'SET_ERROR': return { ...state, isLoading: false, error: action.payload }
    default: return state
  }
}

export function ShipmentProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const { isAuthenticated } = useAuth()

  useEffect(() => {
    if (!isAuthenticated) return
    dispatch({ type: 'LOADING' })
    service.listShipments()
      .then((data) => dispatch({ type: 'SET_SHIPMENTS', payload: data }))
      .catch((error) => dispatch({ type: 'SET_ERROR', payload: error.message }))
  }, [isAuthenticated])

  async function createShipment(data) {
    const shipment = await service.createShipment(data)
    dispatch({ type: 'ADD_SHIPMENT', payload: shipment })
    return shipment
  }
  async function updateShipmentStatus(id, status, note, failedReason = null) {
    await service.updateStatus(id, status, note, failedReason)
    dispatch({ type: 'UPDATE_STATUS', payload: { id, status } })
  }
  async function cancelShipment(id) {
    await service.cancelShipment(id)
    dispatch({ type: 'CANCEL_SHIPMENT', payload: id })
  }
  async function deleteShipment(id) {
    await service.deleteShipment(id)
    dispatch({ type: 'DELETE_SHIPMENT', payload: id })
  }

  const value = useMemo(() => ({
    ...state,
    createShipment,
    updateShipmentStatus,
    cancelShipment,
    deleteShipment,
    setFilter: (status) => dispatch({ type: 'SET_FILTER', payload: status }),
    setSearchQuery: (query) => dispatch({ type: 'SET_SEARCH_QUERY', payload: query }),
  }), [state])
  return <ShipmentContext.Provider value={value}>{children}</ShipmentContext.Provider>
}

export function useShipments() {
  const context = useContext(ShipmentContext)
  if (!context) throw new Error('useShipments must be used within ShipmentProvider')
  return context
}
