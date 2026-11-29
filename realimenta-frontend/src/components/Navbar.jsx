
import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
    const navigate = useNavigate()
    const { usuario, cerrarSesion } = useAuth()

    const tipoUsuario = (
        usuario?.tipoUsuario ||
        usuario?.rol ||
        ''
    ).toUpperCase()

    const esAdmin = tipoUsuario === 'ADMIN'

    const salir = () => {
        cerrarSesion()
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
                    onClick={salir}
                >
                    Cerrar sesión
                </button>
            </nav>
        </header>
    )
}

export default Navbar

