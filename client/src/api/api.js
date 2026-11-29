import { API_URL } from '../config.js'

/**
 * Todas las llamadas pasan por acá: suma el token Bearer cuando hace falta
 * y convierte las respuestas de error en Error con `status` y `mensaje`.
 */
const request = async (path, options = {}, token) => {
  const headers = { ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })
  const texto = await response.text()
  let data = null

  if (texto) {
    try {
      data = JSON.parse(texto)
    } catch {
      data = texto
    }
  }

  if (!response.ok) {
    const mensaje = (typeof data === 'object' && data !== null)
      ? (data.error || data.mensaje || data.message)
      : data
    const error = new Error(mensaje || 'No se pudo completar la solicitud.')
    error.status = response.status
    throw error
  }

  return data
}

const jsonHeaders = { 'Content-Type': 'application/json' }
const jsonBody = (datos) => ({ method: 'POST', headers: jsonHeaders, body: JSON.stringify(datos) })

// ---------- Productos ----------

export const getProductos = () => request('/api/productos')
export const getProducto = (id) => request(`/api/productos/${id}`)

export const crearProducto = (producto) => request('/api/productos', {
  method: 'POST',
  headers: jsonHeaders,
  body: JSON.stringify(producto)
})

export const actualizarProducto = (id, producto) => request(`/api/productos/${id}`, {
  method: 'PUT',
  headers: jsonHeaders,
  body: JSON.stringify(producto)
})

export const eliminarProducto = (id) => request(`/api/productos/${id}`, {
  method: 'DELETE'
})

// ---------- Autenticación ----------

// Acepta /registro o /register para facilitar la integración con el backend.
export const registrar = async (datos) => {
  try {
    return await request('/api/auth/registro', jsonBody(datos))
  } catch (error) {
    if (error.status === 404) return request('/api/auth/register', jsonBody(datos))
    throw error
  }
}

export const iniciarSesion = async (datos) => {
  try {
    return await request('/api/auth/login', jsonBody(datos))
  } catch (error) {
    if (error.status === 404) return request('/api/login', jsonBody(datos))
    throw error
  }
}

// El backend expone /me; se conserva /perfil como fallback por compatibilidad.
export const getPerfil = async (token) => {
  try {
    return await request('/api/auth/me', {}, token)
  } catch (error) {
    if (error.status === 404) return request('/api/auth/perfil', {}, token)
    throw error
  }
}

// ---------- Pedidos ----------

export const crearPedido = (pedido, token) => request('/api/pedidos', {
  method: 'POST',
  headers: jsonHeaders,
  body: JSON.stringify(pedido)
}, token)

export const getMisPedidos = (token) => request('/api/pedidos/mis-pedidos', {}, token)
