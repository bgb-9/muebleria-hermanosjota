import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { crearPedido } from '../api/api.js'
import { useAuth } from './AuthContext.jsx'

const CART_KEY = 'hermanos-jota-carrito-v2'
const CartContext = createContext(null)

const leerCarrito = () => {
  try {
    const guardado = JSON.parse(localStorage.getItem(CART_KEY))
    return Array.isArray(guardado) ? guardado : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const { token, logout } = useAuth()
  const [carrito, setCarrito] = useState(leerCarrito)
  const [toast, setToast] = useState(null)
  const [procesandoCompra, setProcesandoCompra] = useState(false)
  const [errorCompra, setErrorCompra] = useState('')
  const [ultimoPedido, setUltimoPedido] = useState(null)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(carrito))
  }, [carrito])

  useEffect(() => {
    if (!toast) return undefined
    const timer = setTimeout(() => setToast(null), 3500)
    return () => clearTimeout(timer)
  }, [toast])

  const agregarProducto = useCallback((producto) => {
    setCarrito((actual) => {
      const existente = actual.find((item) => item._id === producto._id)
      if (existente) {
        return actual.map((item) => (
          item._id === producto._id ? { ...item, cantidad: item.cantidad + 1 } : item
        ))
      }
      return [...actual, { ...producto, cantidad: 1 }]
    })
    setToast({ id: Date.now(), nombre: producto.nombre })
    setUltimoPedido(null)
    setErrorCompra('')
  }, [])

  const cambiarCantidad = useCallback((productoId, delta) => {
    setCarrito((actual) => actual
      .map((item) => (item._id === productoId ? { ...item, cantidad: item.cantidad + delta } : item))
      .filter((item) => item.cantidad > 0))
  }, [])

  const eliminarProducto = useCallback((productoId) => {
    setCarrito((actual) => actual.filter((item) => item._id !== productoId))
  }, [])

  const vaciarCarrito = useCallback(() => {
    setCarrito([])
  }, [])

  const limpiarToast = useCallback(() => setToast(null), [])

  const cantidadProductos = useMemo(
    () => carrito.reduce((total, item) => total + item.cantidad, 0),
    [carrito]
  )

  const total = useMemo(
    () => carrito.reduce((suma, item) => suma + (item.precio ?? 0) * item.cantidad, 0),
    [carrito]
  )

  // Compra autenticada: envía el JWT en el header y vacía el carrito si OK.
  const finalizarCompra = useCallback(async () => {
    if (carrito.length === 0) throw new Error('El carrito está vacío.')
    if (!token) throw new Error('Iniciá sesión para finalizar la compra.')

    setProcesandoCompra(true)
    setErrorCompra('')
    setUltimoPedido(null)

    try {
      // El backend valida los ids y calcula nombres, precios y total desde la DB.
      const pedido = await crearPedido({
        items: carrito.map(({ _id, cantidad }) => ({
          productoId: _id,
          cantidad
        }))
      }, token)

      setUltimoPedido(pedido)
      setCarrito([])
      return pedido
    } catch (error) {
      if (error.status === 401) {
        logout()
        setErrorCompra('Tu sesión venció. Ingresá nuevamente para comprar.')
      } else {
        setErrorCompra(error.message || 'No se pudo finalizar la compra.')
      }
      throw error
    } finally {
      setProcesandoCompra(false)
    }
  }, [carrito, token, logout])

  const valor = useMemo(() => ({
    carrito,
    cantidadProductos,
    total,
    agregarProducto,
    cambiarCantidad,
    eliminarProducto,
    vaciarCarrito,
    finalizarCompra,
    procesandoCompra,
    errorCompra,
    ultimoPedido,
    toast,
    limpiarToast
  }), [
    carrito,
    cantidadProductos,
    total,
    agregarProducto,
    cambiarCantidad,
    eliminarProducto,
    vaciarCarrito,
    finalizarCompra,
    procesandoCompra,
    errorCompra,
    ultimoPedido,
    toast,
    limpiarToast
  ])

  return (
    <CartContext.Provider value={valor}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const contexto = useContext(CartContext)
  if (!contexto) throw new Error('useCart debe usarse dentro de CartProvider')
  return contexto
}
