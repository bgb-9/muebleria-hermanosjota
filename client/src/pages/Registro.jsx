import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

function Registro() {
  const { registro, autenticado } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    nombre: '',
    email: '',
    password: '',
    confirmarPassword: ''
  })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  if (autenticado) return <Navigate to="/perfil" replace />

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
    if (!form.nombre.trim()) nuevosErrores.nombre = 'Ingresá tu nombre.'
    if (!form.email.trim()) nuevosErrores.email = 'Ingresá tu correo electrónico.'
    if (form.password.length < 6) nuevosErrores.password = 'La contraseña debe tener al menos 6 caracteres.'
    if (form.password !== form.confirmarPassword) {
      nuevosErrores.confirmarPassword = 'Las contraseñas no coinciden.'
    }
    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    try {
      setEnviando(true)
      setError('')
      await registro({
        nombre: form.nombre.trim(),
        email: form.email.trim(),
        password: form.password
      })
      navigate('/perfil', { replace: true })
    } catch (submitError) {
      setError(submitError.message || 'No se pudo crear la cuenta. Intentá nuevamente.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="auth">
      <div className="auth-card">
        <h1 className="auth__title">Crear cuenta</h1>
        <p className="auth__subtitle">
          Registrate para guardar tus datos y seguir tus pedidos.
        </p>

        <form className="product-form" onSubmit={handleSubmit} noValidate>
          {error && <p className="alert alert--error" role="alert">{error}</p>}

          <div className={`form-field${errores.nombre ? ' form-field--error' : ''}`}>
            <label htmlFor="registro-nombre">Nombre</label>
            <input
              id="registro-nombre"
              name="nombre"
              type="text"
              autoComplete="name"
              placeholder="Tu nombre"
              value={form.nombre}
              onChange={handleChange}
              aria-invalid={Boolean(errores.nombre)}
            />
            {errores.nombre && <p className="form-field__error">{errores.nombre}</p>}
          </div>

          <div className={`form-field${errores.email ? ' form-field--error' : ''}`}>
            <label htmlFor="registro-email">Correo electrónico</label>
            <input
              id="registro-email"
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

          <div className="product-form__grid">
            <div className={`form-field${errores.password ? ' form-field--error' : ''}`}>
              <label htmlFor="registro-password">Contraseña</label>
              <input
                id="registro-password"
                name="password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={handleChange}
                aria-invalid={Boolean(errores.password)}
              />
              {errores.password && <p className="form-field__error">{errores.password}</p>}
            </div>

            <div className={`form-field${errores.confirmarPassword ? ' form-field--error' : ''}`}>
              <label htmlFor="registro-confirmar">Repetir contraseña</label>
              <input
                id="registro-confirmar"
                name="confirmarPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmarPassword}
                onChange={handleChange}
                aria-invalid={Boolean(errores.confirmarPassword)}
              />
              {errores.confirmarPassword && (
                <p className="form-field__error">{errores.confirmarPassword}</p>
              )}
            </div>
          </div>

          <div className="product-form__actions">
            <button type="submit" className="btn btn--primary" disabled={enviando}>
              {enviando ? 'Creando cuenta...' : 'Crear cuenta'}
            </button>
          </div>
        </form>

        <p className="auth__footer">
          ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
        </p>
      </div>
    </section>
  )
}

export default Registro
