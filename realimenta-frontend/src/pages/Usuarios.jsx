
import { useEffect, useState } from 'react'
import api from '../services/api'

function Usuarios() {
  const usuarioActual = JSON.parse(
    sessionStorage.getItem('usuario') || 'null'
  )

  const esAdmin = usuarioActual?.tipoUsuario === 'ADMIN'

  const [usuarios, setUsuarios] = useState([])

  const [nuevoUsuario, setNuevoUsuario] = useState({
    nombre: '',
    correo: '',
    contrasena: '',
    telefono: '',
    direccion: '',
    tipoUsuario: 'DONANTE'
  })

  const [cargando, setCargando] = useState(true)
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (esAdmin) {
      cargarUsuarios()
    } else {
      setCargando(false)
    }
  }, [esAdmin])

  const cargarUsuarios = async () => {
    try {
      const respuesta = await api.get('/usuarios')
      setUsuarios(respuesta.data)
    } catch (error) {
      setError('No fue posible cargar los usuarios.')
    } finally {
      setCargando(false)
    }
  }

  const manejarCambio = (e) => {
    const { name, value } = e.target

    setNuevoUsuario({
      ...nuevoUsuario,
      [name]: value
    })
  }

  const registrarUsuario = async (e) => {
    e.preventDefault()
    setMensaje('')
    setError('')

    try {
      const respuesta = await api.post('/usuarios', nuevoUsuario)

      setUsuarios([...usuarios, respuesta.data])

      setNuevoUsuario({
        nombre: '',
        correo: '',
        contrasena: '',
        telefono: '',
        direccion: '',
        tipoUsuario: 'DONANTE'
      })

      setMensaje('Usuario registrado correctamente.')
    } catch (error) {
      const detalle = error.response?.data

      if (
        typeof detalle === 'string' &&
        detalle.toLowerCase().includes('correo ya se encuentra registrado')
      ) {
        setError('Este correo electrónico ya está registrado.')
      } else {
        setError(
          typeof detalle === 'string'
            ? detalle
            : 'No fue posible registrar el usuario.'
        )
      }
    }
  }

  const eliminarUsuario = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar este usuario?'
    )

    if (!confirmar) return

    setMensaje('')
    setError('')

    try {
      await api.delete(`/usuarios/${id}`)

      setUsuarios(
        usuarios.filter(usuario => usuario.id !== id)
      )

      setMensaje('Usuario eliminado correctamente.')
    } catch (error) {
      const detalle = error.response?.data

      setError(
        typeof detalle === 'string'
          ? detalle
          : 'No fue posible eliminar el usuario.'
      )
    }
  }

  // Restringir el módulo a los administradores.
  if (!esAdmin) {
    return (
      <main className="pagina">
        <h2>Acceso restringido</h2>
        <p>
          No tienes permisos para administrar usuarios.
        </p>
      </main>
    )
  }

  return (
    <main className="pagina">
      <h2>Gestión de usuarios</h2>

      <p>
        Registra y consulta los usuarios que participan
        en la plataforma ReAlimenta.
      </p>

      <section className="formulario-usuarios">
        <h3>Registrar nuevo usuario</h3>

        <form onSubmit={registrarUsuario}>
          <input
            type="text"
            name="nombre"
            placeholder="Nombre completo"
            value={nuevoUsuario.nombre}
            onChange={manejarCambio}
            required
          />

          <input
            type="email"
            name="correo"
            placeholder="Correo electrónico"
            value={nuevoUsuario.correo}
            onChange={manejarCambio}
            required
          />

          <input
            type="password"
            name="contrasena"
            placeholder="Contraseña"
            value={nuevoUsuario.contrasena}
            onChange={manejarCambio}
            required
          />

          <input
            type="text"
            name="telefono"
            placeholder="Teléfono"
            value={nuevoUsuario.telefono}
            onChange={manejarCambio}
          />

          <input
            type="text"
            name="direccion"
            placeholder="Dirección"
            value={nuevoUsuario.direccion}
            onChange={manejarCambio}
          />

          <select
            name="tipoUsuario"
            value={nuevoUsuario.tipoUsuario}
            onChange={manejarCambio}
          >
            <option value="DONANTE">Donante</option>
            <option value="BENEFICIARIO">Beneficiario</option>
          </select>

          <button type="submit">
            Registrar usuario
          </button>
        </form>
      </section>

      {mensaje && <p className="mensaje">{mensaje}</p>}
      {error && <p className="error">{error}</p>}

      <section className="seccion-registros">
        <h3>Usuarios registrados</h3>

        {cargando ? (
          <p>Cargando usuarios...</p>
        ) : usuarios.length === 0 ? (
          <p>No hay usuarios registrados.</p>
        ) : (
          <div className="contenedor-tarjetas">
            {usuarios.map(usuario => (
              <article className="tarjeta" key={usuario.id}>
                <h4>{usuario.nombre}</h4>

                <p>
                  <strong>Correo:</strong> {usuario.correo}
                </p>

                <p>
                  <strong>Teléfono:</strong>{' '}
                  {usuario.telefono || 'No registrado'}
                </p>

                <p>
                  <strong>Dirección:</strong>{' '}
                  {usuario.direccion || 'No registrada'}
                </p>

                <p>
                  <strong>Rol:</strong> {usuario.tipoUsuario}
                </p>

                <button
                  type="button"
                  className="boton-eliminar"
                  onClick={() => eliminarUsuario(usuario.id)}
                >
                  Eliminar usuario
                </button>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

export default Usuarios
