/* oxlint-disable react/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

const AuthContext = createContext(null)
const initialState = { user: null, isAuthenticated: false, isLoading: true, error: null }

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) throw new Error('Supabase is not configured.')
  return supabase
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN_START': return { ...state, isLoading: true, error: null }
    case 'LOGIN_SUCCESS': return { user: action.payload, isAuthenticated: true, isLoading: false, error: null }
    case 'LOGIN_FAILURE': return { ...state, isLoading: false, error: action.payload }
    case 'LOGOUT': return { ...initialState, isLoading: false }
    default: return state
  }
}

async function loadProfile(user) {
  if (!user) return null
  const { data, error } = await supabase.from('profiles').select('*').eq('id', user.id).maybeSingle()
  if (error) throw error
  return { ...user, profile: data }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    if (!isSupabaseConfigured) {
      dispatch({ type: 'LOGIN_FAILURE', payload: 'Supabase is not configured.' })
      return
    }
    supabase.auth.getSession().then(async ({ data, error }) => {
      if (error) dispatch({ type: 'LOGIN_FAILURE', payload: error.message })
      else if (data.session) {
        try { dispatch({ type: 'LOGIN_SUCCESS', payload: await loadProfile(data.session.user) }) }
        catch (e) { dispatch({ type: 'LOGIN_FAILURE', payload: e.message }) }
      } else dispatch({ type: 'LOGOUT' })
    })
    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        try { dispatch({ type: 'LOGIN_SUCCESS', payload: await loadProfile(session.user) }) }
        catch (e) { dispatch({ type: 'LOGIN_FAILURE', payload: e.message }) }
      } else dispatch({ type: 'LOGOUT' })
    })
    return () => listener.subscription.unsubscribe()
  }, [])

  async function login({ email, password }) {
    dispatch({ type: 'LOGIN_START' })
    const { data, error } = await requireSupabase().auth.signInWithPassword({ email, password })
    if (error) { dispatch({ type: 'LOGIN_FAILURE', payload: error.message }); throw error }
    const profile = await loadProfile(data.user)
    dispatch({ type: 'LOGIN_SUCCESS', payload: profile })
    return profile
  }

  async function register({ name, email, phone, password }) {
    dispatch({ type: 'LOGIN_START' })
    const { data, error } = await requireSupabase().auth.signUp({
      email,
      password,
      options: { data: { full_name: name, phone, role: 'customer' } },
    })
    if (error) { dispatch({ type: 'LOGIN_FAILURE', payload: error.message }); throw error }
    if (data.session) {
      const profile = await loadProfile(data.user)
      dispatch({ type: 'LOGIN_SUCCESS', payload: profile })
      return profile
    }
    dispatch({ type: 'LOGOUT' })
    return { needsConfirmation: true }
  }

  async function logout() {
    await requireSupabase().auth.signOut()
    dispatch({ type: 'LOGOUT' })
  }

  const value = useMemo(() => ({ ...state, login, register, logout }), [state])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}
