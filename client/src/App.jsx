import { useEffect, useState } from 'react'
import { Route, Routes, useLocation } from 'react-router-dom'
import Cart from './components/Cart.jsx'
import ContactForm from './components/ContactForm.jsx'
import Footer from './components/Footer.jsx'
import Navbar from './components/Navbar.jsx'
import ProductDetail from './components/ProductDetail.jsx'
import ProductList from './components/ProductList.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import AdminCrearProducto from './pages/AdminCrearProducto.jsx'
import AdminEditarProducto from './pages/AdminEditarProducto.jsx'
import AdminProductos from './pages/AdminProductos.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import MisPedidos from './pages/MisPedidos.jsx'
import NotFound from './pages/NotFound.jsx'
import Perfil from './pages/Perfil.jsx'
import Registro from './pages/Registro.jsx'
import { useCart } from './context/CartContext.jsx'

function App() {
  const [cartOpen, setCartOpen] = useState(false)
  const { pathname } = useLocation()
  const {
    carrito,
    cantidadProductos,
    total,
    agregarProducto,
    cambiarCantidad,
    eliminarProducto,
    toast,
    limpiarToast
  } = useCart()

  // Al cambiar de ruta, volver arriba de la página
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="app">
      <Navbar
        cartCount={cantidadProductos}
        onCartClick={() => {
          limpiarToast()
          setCartOpen((isOpen) => !isOpen)
        }}
        toast={toast}
        onViewCart={() => {
          limpiarToast()
          setCartOpen(true)
        }}
      />

      <main>
        <Routes>
          <Route path="/" element={<Home onAddToCart={agregarProducto} />} />
          <Route path="/productos" element={<ProductList onAddToCart={agregarProducto} />} />
          <Route path="/productos/:id" element={<ProductDetail onAddToCart={agregarProducto} />} />
          <Route path="/contacto" element={<ContactForm />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/login" element={<Login />} />
          <Route path="/perfil" element={<ProtectedRoute><Perfil /></ProtectedRoute>} />
          <Route path="/mis-pedidos" element={<ProtectedRoute><MisPedidos /></ProtectedRoute>} />
          <Route path="/admin" element={<AdminProductos />} />
          <Route path="/admin/crear-producto" element={<AdminCrearProducto />} />
          <Route path="/admin/editar-producto/:id" element={<AdminEditarProducto />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <Footer />
      <Cart
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        carrito={carrito}
        onCambiarCantidad={cambiarCantidad}
        onEliminar={eliminarProducto}
        total={total}
      />
    </div>
  )
}

export default App
