
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context/AuthContext'

function Login() {
    const [esRegistro, setEsRegistro] = useState(false)

    const [correo, setCorreo] = useState('')
    const [contrasena, setContrasena] = useState('')

    const [nuevoUsuario, setNuevoUsuario] = useState({
        nombre: '',
        correo: '',
        contrasena: '',
        telefono: '',
        direccion: '',
        tipoUsuario: 'DONANTE'
    })

    const [mensaje, setMensaje] = useState('')
    const [cargando, setCargando] = useState(false)

    const navigate = useNavigate()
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

            iniciarSesion(usuario, respuesta.data.token)
            navigate('/')

        } catch (error) {
            console.error('Error al iniciar sesión:', error)
            setMensaje('Correo o contraseña incorrectos')
        } finally {
            setCargando(false)
        }
    }

    const manejarCambio = (e) => {
        setNuevoUsuario({
            ...nuevoUsuario,
            [e.target.name]: e.target.value
        })
    }

    const registrarUsuario = async (e) => {
        e.preventDefault()
        setMensaje('')
        setCargando(true)

        try {
            await api.post('/usuarios', nuevoUsuario)

            setCorreo(nuevoUsuario.correo)
            setContrasena('')
            setNuevoUsuario({
                nombre: '',
                correo: '',
                contrasena: '',
                telefono: '',
                direccion: '',
                tipoUsuario: 'DONANTE'
            })

            setEsRegistro(false)
            setMensaje('¡Cuenta creada correctamente! Ahora puedes iniciar sesión.')

        } catch (error) {
            console.error('Error al registrar usuario:', error)

            const detalle = error.response?.data
            setMensaje(
                typeof detalle === 'string'
                    ? detalle
                    : detalle?.message || 'No fue posible crear la cuenta. Verifica los datos.'
            )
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

                {esRegistro ? (

                    <form className="login-form" onSubmit={registrarUsuario}>

                        <div className="login-form-titulo">
                            <span>ÚNETE A NUESTRA COMUNIDAD</span>
                            <h2>Crear cuenta</h2>
                            <p>Regístrate para comenzar a utilizar ReAlimenta.</p>
                        </div>

                        {mensaje && (
                            <div className="login-error">
                                {mensaje}
                            </div>
                        )}

                        <div className="login-campo">
                            <label>Nombre completo</label>
                            <input
                                type="text"
                                name="nombre"
                                value={nuevoUsuario.nombre}
                                onChange={manejarCambio}
                                placeholder="Tu nombre"
                                required
                            />
                        </div>

                        <div className="login-campo">
                            <label>Correo electrónico</label>
                            <input
                                type="email"
                                name="correo"
                                value={nuevoUsuario.correo}
                                onChange={manejarCambio}
                                placeholder="ejemplo@correo.com"
                                required
                            />
                        </div>

                        <div className="login-campo">
                            <label>Contraseña</label>
                            <input
                                type="password"
                                name="contrasena"
                                value={nuevoUsuario.contrasena}
                                onChange={manejarCambio}
                                placeholder="Crea una contraseña"
                                required
                            />
                        </div>

                        <div className="login-campo">
                            <label>Teléfono</label>
                            <input
                                type="tel"
                                name="telefono"
                                value={nuevoUsuario.telefono}
                                onChange={manejarCambio}
                                placeholder="Tu número de teléfono"
                                required
                            />
                        </div>

                        <div className="login-campo">
                            <label>Dirección</label>
                            <input
                                type="text"
                                name="direccion"
                                value={nuevoUsuario.direccion}
                                onChange={manejarCambio}
                                placeholder="Tu dirección"
                                required
                            />
                        </div>

                        <div className="login-campo">
                            <label>Tipo de usuario</label>
                            <select
                                name="tipoUsuario"
                                value={nuevoUsuario.tipoUsuario}
                                onChange={manejarCambio}
                                required
                            >
                                <option value="DONANTE">Donante</option>
                                <option value="BENEFICIARIO">Beneficiario</option>
                            </select>
                        </div>

                        <button type="submit" disabled={cargando}>
                            {cargando ? 'Creando cuenta...' : 'Registrarme'}
                        </button>

                        <p className="login-pie">
                            ¿Ya tienes una cuenta?{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    setEsRegistro(false)
                                    setMensaje('')
                                }}
                            >
                                Inicia sesión
                            </button>
                        </p>

                    </form>

                ) : (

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

                        <button type="submit" disabled={cargando}>
                            {cargando ? 'Ingresando...' : 'Iniciar sesión'}
                            {!cargando && <span> →</span>}
                        </button>

                        <p className="login-pie">
                            ¿No tienes una cuenta?{' '}
                            <button
                                type="button"
                                onClick={() => {
                                    setEsRegistro(true)
                                    setMensaje('')
                                }}
                            >
                                Regístrate aquí
                            </button>
                        </p>

                        <p className="login-pie">
                            ReAlimenta · Alimentar también es compartir.
                        </p>

                    </form>

                )}

            </section>

        </div>
    )
}

export default Login
