
import { useEffect, useState } from 'react'
import api from '../services/api'

function Alimentos() {

  const usuarioActual = JSON.parse(
    sessionStorage.getItem('usuario') || 'null'
  )

  const tipoUsuario = usuarioActual?.tipoUsuario

  const esDonante = tipoUsuario === 'DONANTE'
  const esAdmin = tipoUsuario === 'ADMIN'
  const esBeneficiario = tipoUsuario === 'BENEFICIARIO'

  const puedeRegistrar = esDonante || esAdmin
  const puedeGestionar = esDonante || esAdmin

  const [alimentos, setAlimentos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [mensaje, setMensaje] = useState('')

  const [mostrarFormulario, setMostrarFormulario] = useState(false)
  const [mostrarEdicion, setMostrarEdicion] = useState(false)

  const [nuevoAlimento, setNuevoAlimento] = useState({
    nombre: '',
    descripcion: '',
    cantidad: '',
    fechaVencimiento: '',
    estado: 'DISPONIBLE'
  })

  const [alimentoEditado, setAlimentoEditado] = useState({
    id: null,
    nombre: '',
    descripcion: '',
    cantidad: '',
    fechaVencimiento: '',
    estado: 'DISPONIBLE'
  })

  // CONSULTAR ALIMENTOS SEGÚN EL ROL

  useEffect(() => {

    const obtenerAlimentos = async () => {

      try {

        let respuesta

        if (esDonante) {
          respuesta = await api.get('/alimentos/mis-alimentos')
        } else {
          respuesta = await api.get('/alimentos')
        }

        setAlimentos(respuesta.data)

      } catch (error) {

        console.error('Error al consultar alimentos:', error)
        setError('No fue posible cargar los alimentos.')

      } finally {

        setCargando(false)

      }

    }

    obtenerAlimentos()

  }, [esDonante])

  // CAMBIOS DEL FORMULARIO DE REGISTRO

  const manejarCambio = (e) => {

    const { name, value } = e.target

    setNuevoAlimento({
      ...nuevoAlimento,
      [name]: value
    })

  }

  // REGISTRAR ALIMENTO

  const registrarAlimento = async (e) => {

    e.preventDefault()
    setMensaje('')
    setError('')

    try {

      const respuesta = await api.post('/alimentos', {
        ...nuevoAlimento,
        cantidad: Number(nuevoAlimento.cantidad)
      })

      setAlimentos([...alimentos, respuesta.data])

      setNuevoAlimento({
        nombre: '',
        descripcion: '',
        cantidad: '',
        fechaVencimiento: '',
        estado: 'DISPONIBLE'
      })

      setMensaje('¡Alimento registrado correctamente!')
      setMostrarFormulario(false)

    } catch (error) {

      console.error('Error al registrar alimento:', error)

      setError(
        error.response?.data || 'No fue posible registrar el alimento.'
      )

    }

  }

  // ABRIR VENTANA DE EDICIÓN

  const abrirEdicion = (alimento) => {

    setAlimentoEditado({
      id: alimento.id,
      nombre: alimento.nombre,
      descripcion: alimento.descripcion || '',
      cantidad: alimento.cantidad,
      fechaVencimiento: alimento.fechaVencimiento,
      estado: alimento.estado
    })

    setMostrarEdicion(true)
    setMostrarFormulario(false)
    setMensaje('')
    setError('')

  }

  // CAMBIOS DEL FORMULARIO DE EDICIÓN

  const manejarCambioEdicion = (e) => {

    const { name, value } = e.target

    setAlimentoEditado({
      ...alimentoEditado,
      [name]: value
    })

  }

  // GUARDAR CAMBIOS

  const guardarEdicion = async (e) => {

    e.preventDefault()
    setMensaje('')
    setError('')

    try {

      const respuesta = await api.put(
        `/alimentos/${alimentoEditado.id}`,
        {
          nombre: alimentoEditado.nombre,
          descripcion: alimentoEditado.descripcion,
          cantidad: Number(alimentoEditado.cantidad),
          fechaVencimiento: alimentoEditado.fechaVencimiento,
          estado: alimentoEditado.estado
        }
      )

      setAlimentos(alimentos.map((alimento) =>
        alimento.id === alimentoEditado.id
          ? respuesta.data
          : alimento
      ))

      setMostrarEdicion(false)
      setMensaje('¡Alimento actualizado correctamente!')

    } catch (error) {

      console.error('Error al actualizar alimento:', error)

      setError(
        error.response?.data || 'No fue posible actualizar el alimento.'
      )

    }

  }

  // ELIMINAR ALIMENTO

  const eliminarAlimento = async (id) => {

    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar este alimento?'
    )

    if (!confirmar) return

    setMensaje('')
    setError('')

    try {

      await api.delete(`/alimentos/${id}`)

      setAlimentos(alimentos.filter(
        alimento => alimento.id !== id
      ))

      setMensaje('Alimento eliminado correctamente.')

    } catch (error) {

      console.error('Error al eliminar alimento:', error)

      setError(
        error.response?.data || 'No fue posible eliminar el alimento.'
      )

    }

  }

  // INTERFAZ

  return (

    <main className="pagina">

      <div className="encabezado-modulo">

        <div>

          <h2>
            {esDonante
              ? 'Mis alimentos'
              : esBeneficiario
                ? 'Alimentos disponibles'
                : 'Gestión de alimentos'}
          </h2>

          <p>
            {esDonante
              ? 'Administra y consulta los alimentos que has publicado.'
              : esBeneficiario
                ? 'Consulta los alimentos ofrecidos por los donantes.'
                : 'Consulta y administra los alimentos de ReAlimenta.'}
          </p>

        </div>

        {puedeRegistrar && (

          <button
            type="button"
            onClick={() => {
              setMostrarFormulario(!mostrarFormulario)
              setMostrarEdicion(false)
              setMensaje('')
              setError('')
            }}
          >
            {mostrarFormulario ? 'Cancelar' : 'Registrar alimento'}
          </button>

        )}

      </div>

      {/* FORMULARIO DE REGISTRO */}

      {mostrarFormulario && puedeRegistrar && (

        <section className="formulario-alimentos">

          <h3>Registrar un alimento</h3>

          <form onSubmit={registrarAlimento}>

            <label>Nombre del alimento</label>

            <input
              type="text"
              name="nombre"
              placeholder="Ej. Arroz"
              value={nuevoAlimento.nombre}
              onChange={manejarCambio}
              required
            />

            <label>Descripción</label>

            <textarea
              name="descripcion"
              placeholder="Descripción del alimento"
              value={nuevoAlimento.descripcion}
              onChange={manejarCambio}
            />

            <label>Cantidad en kilogramos</label>

            <input
              type="number"
              name="cantidad"
              placeholder="Ej. 20"
              min="1"
              value={nuevoAlimento.cantidad}
              onChange={manejarCambio}
              required
            />

            <label>Fecha de vencimiento</label>

            <input
              type="date"
              name="fechaVencimiento"
              value={nuevoAlimento.fechaVencimiento}
              onChange={manejarCambio}
              required
            />

            <button type="submit">
              Guardar alimento
            </button>

          </form>

        </section>

      )}

      {/* MENSAJES */}

      {mensaje && (
        <p className="mensaje">{mensaje}</p>
      )}

      {error && (
        <p className="error">{error}</p>
      )}

      {/* LISTADO DE ALIMENTOS */}

      <section className="seccion-registros">

        <h3>
          {esDonante
            ? 'Mis publicaciones'
            : 'Alimentos registrados'}
        </h3>

        {cargando ? (

          <p>Cargando alimentos...</p>

        ) : alimentos.length === 0 ? (

          <p>
            {esDonante
              ? 'Todavía no has publicado alimentos.'
              : 'No hay alimentos registrados.'}
          </p>

        ) : (

          <div className="contenedor-tarjetas">

            {alimentos.map((alimento) => (

              <article className="tarjeta" key={alimento.id}>

                <h3>{alimento.nombre}</h3>

                <p>
                  {alimento.descripcion || 'Sin descripción'}
                </p>

                <strong>
                  Cantidad: {alimento.cantidad} kg
                </strong>

                <p>
                  Vencimiento: {alimento.fechaVencimiento}
                </p>

                <span className="estado">
                  {alimento.estado}
                </span>

                {puedeGestionar && (

                  <div className="acciones-alimento">

                    <button
                      type="button"
                      onClick={() => abrirEdicion(alimento)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      onClick={() => eliminarAlimento(alimento.id)}
                    >
                      Eliminar
                    </button>

                  </div>

                )}

              </article>

            ))}

          </div>

        )}

      </section>

      {/* VENTANA EMERGENTE DE EDICIÓN */}

      {mostrarEdicion && (

        <div className="modal-fondo">

          <section className="modal-contenido">

            <h2>Editar alimento</h2>

            <form onSubmit={guardarEdicion}>

              <label>Nombre del alimento</label>

              <input
                type="text"
                name="nombre"
                value={alimentoEditado.nombre}
                onChange={manejarCambioEdicion}
                required
              />

              <label>Descripción</label>

              <textarea
                name="descripcion"
                value={alimentoEditado.descripcion}
                onChange={manejarCambioEdicion}
              />

              <label>Cantidad en kilogramos</label>

              <input
                type="number"
                name="cantidad"
                min="1"
                value={alimentoEditado.cantidad}
                onChange={manejarCambioEdicion}
                required
              />

              <label>Fecha de vencimiento</label>

              <input
                type="date"
                name="fechaVencimiento"
                value={alimentoEditado.fechaVencimiento}
                onChange={manejarCambioEdicion}
                required
              />

              <label>Estado</label>

              <select
                name="estado"
                value={alimentoEditado.estado}
                onChange={manejarCambioEdicion}
              >
                <option value="DISPONIBLE">DISPONIBLE</option>
                <option value="RESERVADO">RESERVADO</option>
                <option value="ENTREGADO">ENTREGADO</option>
              </select>

              <div className="acciones-modal">

                <button type="submit">
                  Guardar cambios
                </button>

                <button
                  type="button"
                  onClick={() => setMostrarEdicion(false)}
                >
                  Cancelar
                </button>

              </div>

            </form>

          </section>

        </div>

      )}

    </main>

  )

}

export default Alimentos
