import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Login() {
  const { login, autenticado } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const destino = location.state?.from?.pathname || '/perfil'

  const [form, setForm] = useState({ email: '', password: '' })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mostrarPassword, setMostrarPassword] = useState(false)

  if (autenticado) return <Navigate to={destino} replace />

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((previo) => ({ ...previo, [name]: value }))
    setErrores((previos) => {
      if (!previos[name]) return previos
      const { [name]: _descartado, ...resto } = previos
      return resto
    })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const nuevosErrores = {}
    if (!form.email.trim()) nuevosErrores.email = 'Ingresá tu correo electrónico.'
    if (!form.password) nuevosErrores.password = 'Ingresá tu contraseña.'
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    try {
      setEnviando(true)
      setError('')
      await login({ email: form.email.trim(), password: form.password })
      navigate(destino, { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'No se pudo iniciar sesión. Revisá tus datos.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="auth">
      <div className="auth-card">
        <h1 className="auth__title">Ingresar</h1>
        <p className="auth__subtitle">
          Entrá para ver tus pedidos y finalizar tus compras.
        </p>

        <form className="product-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="alert alert--error" role="alert">{error}</p>}

          <div className={`form-field${errores.email ? ' form-field--error' : ''}`}>
            <label htmlFor="login-email">Correo electrónico</label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vos@ejemplo.com"
              value={form.email}
              onChange={handleChange}
              aria-invalid={Boolean(errores.email)}
            />
            {errores.email && <p className="form-field__error">{errores.email}</p>}
          </div>

          <div className={`form-field${errores.password ? ' form-field--error' : ''}`}>
            <label htmlFor="login-password">Contraseña</label>
            <input
              id="login-password"
              name="password"
              type={mostrarPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Tu contraseña"
              value={form.password}
              onChange={handleChange}
              aria-invalid={Boolean(errores.password)}
            />
            {errores.password && <p className="form-field__error">{errores.password}</p>}
            <button
              type="button"
              className="auth__show-password"
              onClick={() => setMostrarPassword((visible) => !visible)}
            >
              {mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            </button>
          </div>

          <div className="product-form__actions">
            <button type="submit" className="btn btn--primary" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Ingresar'}
            </button>
          </div>
        </form>

        <p className="auth__footer">
          ¿Todavía no tenés cuenta? <Link to="/registro">Registrate</Link>
        </p>
      </div>
    </section>
  )
}

export default Login
