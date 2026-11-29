import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Perfil() {
  const { usuario, logout } = useAuth()
  const navigate = useNavigate()

  const nombre = usuario?.nombre || usuario?.name || 'Cliente'
  const email = usuario?.email || '—'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <section className="perfil">
      <div className="perfil__inner">
        <h1 className="perfil__title">Mi cuenta</h1>
        <p className="perfil__subtitle">Tus datos y el estado de tu sesión.</p>

        <div className="perfil-card">
          <div className="perfil-card__avatar" aria-hidden="true">
            {nombre.trim().charAt(0).toUpperCase()}
          </div>
          <div className="perfil-card__datos">
            <h2 className="perfil-card__nombre">{nombre}</h2>
            <p className="perfil-card__email">{email}</p>
            {(usuario?.role || usuario?.rol) && (
              <p className="perfil-card__rol">Rol: {usuario.role ?? usuario.rol}</p>
            )}
          </div>
        </div>

        <div className="perfil__acciones">
          <Link to="/mis-pedidos" className="btn btn--primary">Ver mis pedidos</Link>
          <Link to="/productos" className="btn btn--secondary">Seguir explorando</Link>
          <button type="button" className="btn btn--danger" onClick={handleLogout}>
            Cerrar sesión
          </button>
        </div>
      </div>
    </section>
  )
}

export default Perfil
