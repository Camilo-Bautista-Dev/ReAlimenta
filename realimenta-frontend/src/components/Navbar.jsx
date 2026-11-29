
import { NavLink, useNavigate } from 'react-router-dom'

function Navbar() {

  const navigate = useNavigate()

  const usuarioActual = JSON.parse(
    sessionStorage.getItem('usuario') || 'null'
  )

  const tipoUsuario = usuarioActual?.tipoUsuario

  const esAdmin = tipoUsuario === 'ADMIN'

  const cerrarSesion = () => {
    sessionStorage.removeItem('token')
    sessionStorage.removeItem('usuario')
    navigate('/login', { replace: true })
  }

  return (
    <header className="navbar">

      <h1>ReAlimenta</h1>

      <nav>

        <NavLink to="/" end>
          Inicio
        </NavLink>

        {esAdmin && (
          <NavLink to="/usuarios">
            Usuarios
          </NavLink>
        )}

        <NavLink to="/alimentos">
          Alimentos
        </NavLink>

        <NavLink to="/donaciones">
          Donaciones
        </NavLink>

        <NavLink to="/solicitudes">
          Solicitudes
        </NavLink>

        <button
          type="button"
          className="navbar-logout"
          onClick={cerrarSesion}
        >
          Cerrar sesión
        </button>

      </nav>

    </header>
  )
}

export default Navbar

