import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import {
  getPerfil,
  iniciarSesion as loginRequest,
  registrar as registroRequest
} from '../api/api.js'

const TOKEN_KEY = 'hermanos-jota-token'
const USER_KEY = 'hermanos-jota-usuario'

const AuthContext = createContext(null)

const leerSesionGuardada = () => {
  try {
    const token = localStorage.getItem(TOKEN_KEY)
    const usuario = JSON.parse(localStorage.getItem(USER_KEY))
    return { token, usuario: usuario && typeof usuario === 'object' ? usuario : null }
  } catch {
    return { token: null, usuario: null }
  }
}

// El backend responde { token, user }; se aceptan alias por compatibilidad.
const extraerSesion = (respuesta, datosEnviados = {}) => {
  const token = respuesta?.token ?? respuesta?.accessToken ?? respuesta?.jwt
  if (!token) throw new Error('El servidor no devolvió un token de acceso.')

  const usuario = respuesta?.usuario ?? respuesta?.user ?? respuesta?.data?.usuario
  return { token, usuario: usuario ?? { email: datosEnviados.email ?? '' } }
}

export function AuthProvider({ children }) {
  const inicial = useMemo(leerSesionGuardada, [])
  const [token, setToken] = useState(inicial.token)
  const [usuario, setUsuario] = useState(inicial.usuario)
  const [verificando, setVerificando] = useState(Boolean(inicial.token))

  const guardarSesion = useCallback(({ token: nuevoToken, usuario: nuevoUsuario }) => {
    localStorage.setItem(TOKEN_KEY, nuevoToken)
    localStorage.setItem(USER_KEY, JSON.stringify(nuevoUsuario))
    setToken(nuevoToken)
    setUsuario(nuevoUsuario)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setToken(null)
    setUsuario(null)
  }, [])

  // Al recargar, corroboramos la sesión con GET /api/auth/me. Si el endpoint
  // falla por 404/500 conservamos la sesión local; un 401/403 la cierra.
  useEffect(() => {
    if (!token) {
      setVerificando(false)
      return undefined
    }

    let cancelado = false

    const verificar = async () => {
      try {
        const respuesta = await getPerfil(token)
        const datos = respuesta?.usuario ?? respuesta?.user ?? respuesta
        if (!cancelado && datos && typeof datos === 'object') {
          setUsuario(datos)
          localStorage.setItem(USER_KEY, JSON.stringify(datos))
        }
      } catch (error) {
        if (!cancelado && (error.status === 401 || error.status === 403)) logout()
      } finally {
        if (!cancelado) setVerificando(false)
      }
    }

    verificar()
    return () => { cancelado = true }
    // Se ejecuta una vez al montar el proveedor
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const login = useCallback(async (credenciales) => {
    const respuesta = await loginRequest(credenciales)
    const sesion = extraerSesion(respuesta, credenciales)
    guardarSesion(sesion)
    return sesion.usuario
  }, [guardarSesion])

  const registro = useCallback(async (datos) => {
    const respuesta = await registroRequest(datos)
    const sesion = extraerSesion(respuesta, datos)
    guardarSesion(sesion)
    return sesion.usuario
  }, [guardarSesion])

  const valor = useMemo(() => ({
    token,
    usuario,
    autenticado: Boolean(token),
    verificando,
    login,
    registro,
    logout
  }), [token, usuario, verificando, login, registro, logout])

  return (
    <AuthContext.Provider value={valor}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const contexto = useContext(AuthContext)
  if (!contexto) throw new Error('useAuth debe usarse dentro de AuthProvider')
  return contexto
}
