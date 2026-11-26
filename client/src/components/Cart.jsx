import { Link, useLocation } from 'react-router-dom'
import { currency } from '../utils/format.js'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'

function Cart({ open, onClose, carrito, onCambiarCantidad, onEliminar, total }) {
  const { autenticado } = useAuth()
  const { finalizarCompra, procesandoCompra, errorCompra, ultimoPedido } = useCart()
  const location = useLocation()

  const handleFinalizar = async () => {
    try {
      await finalizarCompra()
    } catch {
      // El mensaje de error ya quedó guardado en CartContext y se muestra abajo.
    }
  }

  return (
    <aside className={`cart-sidebar ${open ? 'cart-sidebar--open' : ''}`} aria-label="Carrito de compras">
      <div className="cart-sidebar__header">
        <h2>Tu carrito</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar carrito">×</button>
      </div>

      <ul className="cart-items">
        {carrito.length === 0 ? (
          <li className="cart-empty">Tu carrito está vacío.</li>
        ) : (
          carrito.map((item) => (
            <li key={item._id} className="cart-item">
              <div className="cart-item__info">
                <strong>{item.nombre}</strong>
                <span>{currency.format(item.precio)} c/u</span>
              </div>

              <div className="cart-item__row">
                <div className="cart-qty-group">
                  <button
                    type="button"
                    className="cart__qty-btn"
                    onClick={() => onCambiarCantidad(item._id, -1)}
                    aria-label={`Restar ${item.nombre}`}
                  >
                    -
                  </button>
                  <span className="cart-qty-number">{item.cantidad}</span>
                  <button
                    type="button"
                    className="cart__qty-btn"
                    onClick={() => onCambiarCantidad(item._id, 1)}
                    aria-label={`Sumar ${item.nombre}`}
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  className="btn-eliminar"
                  onClick={() => onEliminar(item._id)}
                  aria-label={`Eliminar ${item.nombre}`}
                >
                  Eliminar
                </button>
              </div>
            </li>
          ))
        )}
      </ul>

      <div className="cart-sidebar__total">
        <span>Total</span>
        <strong>{currency.format(total)}</strong>
      </div>

      <div className="cart-sidebar__checkout">
        {errorCompra && <p className="alert alert--error" role="alert">{errorCompra}</p>}

        {ultimoPedido && (
          <p className="alert alert--success" role="status">
            ¡Compra confirmada! <Link to="/mis-pedidos" onClick={onClose}>Ver mis pedidos</Link>
          </p>
        )}

        {autenticado ? (
          <button
            type="button"
            className="btn btn--primary btn--large cart-sidebar__buy"
            onClick={handleFinalizar}
            disabled={procesandoCompra || carrito.length === 0}
          >
            {procesandoCompra ? 'Procesando compra...' : 'Finalizar compra'}
          </button>
        ) : (
          <Link
            to="/login"
            state={{ from: location }}
            className="btn btn--primary btn--large cart-sidebar__buy"
            onClick={onClose}
          >
            Ingresar para comprar
          </Link>
        )}
      </div>
    </aside>
  )
}

export default Cart
