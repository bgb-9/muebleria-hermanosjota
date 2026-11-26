import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

/**
 * Envuelve a las rutas privadas. Mientras se comprueba la sesión guardada
 * muestra un estado de carga; si no hay sesión, redirige a /login recordando
 * la ruta original para volver después de autenticarse.
 */
function ProtectedRoute({ children }) {
  const { autenticado, verificando } = useAuth()
  const location = useLocation()

  if (verificando) {
    return (
      <section className="auth-estado">
        <div className="loading-state" role="status" aria-live="polite">
          <span className="loading-state__spinner" aria-hidden="true" />
          <span>Verificando sesión...</span>
        </div>
      </section>
    )
  }

  if (!autenticado) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return children
}

export default ProtectedRoute
