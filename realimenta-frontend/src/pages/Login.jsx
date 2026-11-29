
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function Login() {

    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')
    const [mensaje, setMensaje] = useState('')
    const [cargando, setCargando] = useState(false)

    const navigate = useNavigate()

    // Obtener la función de autenticación del contexto
    const { iniciarSesion } = useAuth()

    const iniciarSesionUsuario = async (e) => {
        e.preventDefault()
        setMensaje('')
        setCargando(true)

        try {
            const respuesta = await api.post('/auth/login', {
                correo,
                contrasena
            })

            const usuario = {
                id: respuesta.data.id,
                nombre: respuesta.data.nombre,
                correo: respuesta.data.correo,
                tipoUsuario: respuesta.data.tipoUsuario
            }

            // Guardar la sesión mediante Context API
            iniciarSesion(usuario, respuesta.data.token)

            navigate('/')

        } catch (error) {
            console.error('Error al iniciar sesión:', error)
            setMensaje('Correo o contraseña incorrectos')
        } finally {
            setCargando(false)
        }
    }

    return (
        <div className="login-container">

            <section className="login-presentacion">

                <div className="login-marca">
                    <span className="login-icono">🌱</span>
                    <h1>ReAlimenta</h1>
                </div>

                <div className="login-texto">
                    <span className="login-etiqueta">
                        ALIMENTOS CON PROPÓSITO
                    </span>

                    <h2>
                        Compartimos alimentos,
                        <span> transformamos vidas.</span>
                    </h2>

                    <p>
                        Conectamos personas, donantes y organizaciones
                        para aprovechar los alimentos y construir
                        una comunidad más solidaria.
                    </p>
                </div>

                <div className="login-frase">
                    <span>💚</span>
                    <p>Un alimento compartido puede cambiar un día.</p>
                </div>

            </section>

            <section className="login-panel">

                <form className="login-form" onSubmit={iniciarSesionUsuario}>

                    <div className="login-form-titulo">
                        <span>BIENVENIDO</span>
                        <h2>Inicia sesión</h2>
                        <p>Ingresa tus datos para continuar.</p>
                    </div>

                    {mensaje && (
                        <div className="login-error">
                            {mensaje}
                        </div>
                    )}

                    <div className="login-campo">
                        <label>Correo electrónico</label>
                        <input
                            type="email"
                            value={correo}
                            onChange={(e) => setCorreo(e.target.value)}
                            placeholder="ejemplo@correo.com"
                            required
                        />
                    </div>

                    <div className="login-campo">
                        <label>Contraseña</label>
                        <input
                            type="password"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            placeholder="Ingresa tu contraseña"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={cargando}
                    >
                        {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                        {!cargando && <span> →</span>}
                    </button>

                    <p className="login-pie">
                        ReAlimenta · Alimentar también es compartir.
                    </p>

                </form>

            </section>

        </div>
    )
}

export default Login
