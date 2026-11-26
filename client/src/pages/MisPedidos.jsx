import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getMisPedidos } from '../api/api.js'
import { useAuth } from '../context/AuthContext.jsx'
import { currency } from '../utils/format.js'

const formatearFecha = (pedido) => {
  const valor = pedido.createdAt ?? pedido.fecha ?? pedido.date
  if (!valor) return ''
  const fecha = new Date(valor)
  if (Number.isNaN(fecha.getTime())) return ''
  return fecha.toLocaleDateString('es-AR', { day: '2-digit', month: 'long', year: 'numeric' })
}

const obtenerItems = (pedido) => {
  if (Array.isArray(pedido.items)) return pedido.items
  if (Array.isArray(pedido.productos)) return pedido.productos
  return []
}

function MisPedidos() {
  const { token } = useAuth()
  const [pedidos, setPedidos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelado = false

    const cargar = async () => {
      try {
        setLoading(true)
        setError('')
        const respuesta = await getMisPedidos(token)
        // Aceptamos tanto un array como { pedidos: [...] }
        if (!cancelado) {
          setPedidos(Array.isArray(respuesta) ? respuesta : (respuesta?.pedidos ?? []))
        }
      } catch (fetchError) {
        if (!cancelado) setError(fetchError.message || 'No se pudieron cargar tus pedidos.')
      } finally {
        if (!cancelado) setLoading(false)
      }
    }

    cargar()
    return () => { cancelado = true }
  }, [token])

  return (
    <section className="pedidos">
      <div className="pedidos__inner">
        <h1 className="pedidos__title">Mis pedidos</h1>
        <p className="pedidos__subtitle">Acá podés seguir cada compra que hiciste.</p>

        {loading ? (
          <div className="loading-state" role="status" aria-live="polite">
            <span className="loading-state__spinner" aria-hidden="true" />
            <span>Cargando pedidos...</span>
          </div>
        ) : error ? (
          <div className="alert alert--error" role="alert">
            <span>{error}</span>
          </div>
        ) : pedidos.length === 0 ? (
          <div className="admin-empty">
            <p>Todavía no hiciste ningún pedido.</p>
            <Link to="/productos" className="btn btn--secondary">Ver productos</Link>
          </div>
        ) : (
          <div className="pedidos__lista">
            {pedidos.map((pedido, indice) => {
              const items = obtenerItems(pedido)
              const fecha = formatearFecha(pedido)
              const total = Number(pedido.total ?? items.reduce(
                (suma, item) => suma + (item.precio ?? item.producto?.precio ?? 0) * (item.cantidad ?? 1),
                0
              ))
              const id = pedido._id ?? pedido.id ?? `pedido-${indice + 1}`

              return (
                <article className="pedido-card" key={id}>
                  <header className="pedido-card__header">
                    <div>
                      <h2 className="pedido-card__titulo">Pedido #{String(id).slice(-6).toUpperCase()}</h2>
                      {fecha && <p className="pedido-card__fecha">{fecha}</p>}
                    </div>
                    {pedido.estado && (
                      <span className="badge badge--ok">{pedido.estado}</span>
                    )}
                  </header>

                  <ul className="pedido-card__items">
                    {items.map((item, itemIndex) => (
                      <li key={item._id ?? item.producto?._id ?? itemIndex}>
                        <span>{item.nombre ?? item.producto?.nombre ?? 'Producto'}</span>
                        <span>
                          {item.cantidad ?? 1} × {currency.format(item.precio ?? item.producto?.precio ?? 0)}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <footer className="pedido-card__total">
                    <span>Total</span>
                    <strong>{currency.format(total)}</strong>
                  </footer>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default MisPedidos
