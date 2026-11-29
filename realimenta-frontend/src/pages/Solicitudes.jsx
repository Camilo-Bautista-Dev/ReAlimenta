
import { useEffect, useState } from 'react'
import api from '../services/api'

function Solicitudes() {

  const usuarioActual = JSON.parse(
    sessionStorage.getItem('usuario') || 'null'
  )

  const tipoUsuario = usuarioActual?.tipoUsuario

  const esAdmin = tipoUsuario === 'ADMIN'
  const esDonante = tipoUsuario === 'DONANTE'
  const esBeneficiario = tipoUsuario === 'BENEFICIARIO'

  const [solicitudes, setSolicitudes] = useState([])
  const [donaciones, setDonaciones] = useState([])
  const [donacionId, setDonacionId] = useState('')
  const [cantidadSolicitada, setCantidadSolicitada] = useState('')
  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  // OBTENER INFORMACIÓN
  const obtenerDatos = async () => {
    try {
      setCargando(true)

      const respuestaSolicitudes = await api.get('/solicitudes')
      setSolicitudes(respuestaSolicitudes.data)

      if (esBeneficiario) {
        const respuestaDonaciones = await api.get('/donaciones')
        setDonaciones(respuestaDonaciones.data)
      }

    } catch (error) {
      console.error(error)
      setError('No fue posible cargar la información.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    obtenerDatos()
  }, [])

  // FILTRAR DONACIONES DISPONIBLES
  const donacionesDisponibles = donaciones.filter(
    donacion =>
      donacion.estado?.toUpperCase() === 'DISPONIBLE' &&
      donacion.cantidadDisponible > 0
  )

  // REGISTRAR SOLICITUD
  const registrarSolicitud = async (e) => {
    e.preventDefault()

    if (enviando) return

    setMensaje('')
    setError('')

    if (!donacionId || !cantidadSolicitada) {
      setError('Selecciona una donación e ingresa una cantidad.')
      return
    }

    const donacionSeleccionada = donacionesDisponibles.find(
      d => d.id === Number(donacionId)
    )

    if (!donacionSeleccionada) {
      setError('La donación seleccionada ya no está disponible.')
      return
    }

    const cantidad = Number(cantidadSolicitada)

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setError('La cantidad debe ser un número entero mayor que cero.')
      return
    }

    if (cantidad > donacionSeleccionada.cantidadDisponible) {
      setError('La cantidad supera las existencias disponibles.')
      return
    }

    try {
      setEnviando(true)

      await api.post('/solicitudes', {
        donacion: {
          id: Number(donacionId)
        },
        cantidadSolicitada: cantidad
      })

      setMensaje('¡Solicitud registrada correctamente!')
      setDonacionId('')
      setCantidadSolicitada('')

      await obtenerDatos()

    } catch (error) {
      console.error(error)
      setError(
        error.response?.data?.message ||
        'No fue posible registrar la solicitud.'
      )
    } finally {
      setEnviando(false)
    }
  }

  // APROBAR O RECHAZAR SOLICITUD
  const cambiarEstado = async (id, accion) => {

    const confirmar = window.confirm(
      accion === 'aprobar'
        ? '¿Deseas aprobar esta solicitud?'
        : '¿Deseas rechazar esta solicitud?'
    )

    if (!confirmar) return

    setMensaje('')
    setError('')

    try {
      await api.put(`/solicitudes/${id}/${accion}`)

      setMensaje(
        accion === 'aprobar'
          ? 'Solicitud aprobada correctamente.'
          : 'Solicitud rechazada correctamente.'
      )

      await obtenerDatos()

    } catch (error) {
      console.error(error)
      setError(
        error.response?.data?.message ||
        'No fue posible actualizar la solicitud.'
      )
    }
  }

  // VALIDAR ACCESO
  if (!esAdmin && !esDonante && !esBeneficiario) {
    return (
      <main className="pagina">
        <h2>Acceso restringido</h2>
        <p>No tienes permisos para consultar las solicitudes.</p>
      </main>
    )
  }

  // CARGANDO
  if (cargando) {
    return (
      <main className="pagina">
        <p>Cargando solicitudes...</p>
      </main>
    )
  }

  return (
    <main className="pagina">

      <h2>Gestión de solicitudes</h2>

      <p>
        Consulta y administra las solicitudes de alimentos de ReAlimenta.
      </p>

      {mensaje && (
        <p style={{ color: 'green' }}>
          {mensaje}
        </p>
      )}

      {error && (
        <p style={{ color: 'red' }}>
          {error}
        </p>
      )}

      {/* FORMULARIO PARA BENEFICIARIOS */}
      {esBeneficiario && (
        <section className="card">

          <h3>Solicitar alimentos</h3>

          <form onSubmit={registrarSolicitud}>

            <label>Selecciona una donación</label>

            <select
              value={donacionId}
              onChange={(e) => setDonacionId(e.target.value)}
            >
              <option value="">Seleccionar donación</option>

              {donacionesDisponibles.map(donacion => (
                <option key={donacion.id} value={donacion.id}>
                  {donacion.alimento?.nombre || 'Alimento'} -
                  {' '}Disponible: {donacion.cantidadDisponible}
                </option>
              ))}

            </select>

            <br /><br />

            <label>Cantidad solicitada</label>

            <input
              type="number"
              min="1"
              value={cantidadSolicitada}
              onChange={(e) => setCantidadSolicitada(e.target.value)}
              placeholder="Ingresa la cantidad"
            />

            <br /><br />

            <button type="submit" disabled={enviando}>
              {enviando ? 'Enviando...' : 'Registrar solicitud'}
            </button>

          </form>

          {donacionesDisponibles.length === 0 && (
            <p>No hay donaciones disponibles actualmente.</p>
          )}

        </section>
      )}

      {/* LISTADO DE SOLICITUDES */}
      <section className="card">

        <h3>
          {esBeneficiario
            ? 'Mis solicitudes'
            : esAdmin
              ? 'Todas las solicitudes'
              : 'Solicitudes de mis donaciones'}
        </h3>

        {solicitudes.length === 0 ? (
          <p>No hay solicitudes registradas.</p>
        ) : (

          <div className="lista-solicitudes">

            {solicitudes.map(solicitud => (

              <article
                key={solicitud.id}
                className="card"
                style={{ marginBottom: '15px' }}
              >

                <h4>
                  Solicitud #{solicitud.id}
                </h4>

                <p>
                  <strong>Alimento:</strong>{' '}
                  {solicitud.donacion?.alimento?.nombre || 'No disponible'}
                </p>

                <p>
                  <strong>Cantidad:</strong>{' '}
                  {solicitud.cantidadSolicitada}
                </p>

                <p>
                  <strong>Beneficiario:</strong>{' '}
                  {solicitud.beneficiario?.nombre || 'No disponible'}
                </p>

                <p>
                  <strong>Fecha:</strong>{' '}
                  {solicitud.fechaSolicitud}
                </p>

                <p>
                  <strong>Estado:</strong>{' '}
                  {solicitud.estado}
                </p>

                {/* BOTONES PARA ADMIN Y DONANTE */}
                {(esAdmin || esDonante) &&
                  solicitud.estado === 'PENDIENTE' && (
                    <div>

                      <button
                        onClick={() =>
                          cambiarEstado(solicitud.id, 'aprobar')
                        }
                      >
                        Aprobar
                      </button>

                      {' '}

                      <button
                        onClick={() =>
                          cambiarEstado(solicitud.id, 'rechazar')
                        }
                      >
                        Rechazar
                      </button>

                    </div>
                  )}

              </article>

            ))}

          </div>

        )}

      </section>

    </main>
  )
}

export default Solicitudes
