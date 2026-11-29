
import { useEffect, useState } from 'react'
import api from '../services/api'

function Donaciones() {

  const usuarioActual = JSON.parse(
    sessionStorage.getItem('usuario') || 'null'
  )

  const tipoUsuario = usuarioActual?.tipoUsuario

  const esDonante = tipoUsuario === 'DONANTE'
  const esAdmin = tipoUsuario === 'ADMIN'
  const esBeneficiario = tipoUsuario === 'BENEFICIARIO'

  const [alimentos, setAlimentos] = useState([])
  const [donaciones, setDonaciones] = useState([])

  const [alimentoId, setAlimentoId] = useState('')
  const [cantidadDonada, setCantidadDonada] = useState('')

  const [mensaje, setMensaje] = useState('')
  const [error, setError] = useState('')

  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)

  // CARGAR INFORMACIÓN
  const obtenerDatos = async () => {
    try {
      setCargando(true)
      setError('')

      const respuestaDonaciones = await api.get('/donaciones')
      setDonaciones(respuestaDonaciones.data)

      if (esDonante) {
        const respuestaAlimentos = await api.get('/alimentos/mis-alimentos')
        setAlimentos(respuestaAlimentos.data)
      }

    } catch (error) {
      console.error(error)
      setError('No fue posible cargar la información de las donaciones.')
    } finally {
      setCargando(false)
    }
  }

  useEffect(() => {
    obtenerDatos()
  }, [])

  // ALIMENTOS DISPONIBLES
  const alimentosDisponibles = alimentos.filter(
    alimento =>
      alimento.estado === 'DISPONIBLE' &&
      alimento.cantidad > 0
  )

  // REGISTRAR DONACIÓN
  const registrarDonacion = async (e) => {
    e.preventDefault()

    if (enviando) return

    setMensaje('')
    setError('')

    if (!alimentoId || !cantidadDonada) {
      setError('Selecciona un alimento e ingresa la cantidad.')
      return
    }

    const alimentoSeleccionado = alimentosDisponibles.find(
      alimento => alimento.id === Number(alimentoId)
    )

    if (!alimentoSeleccionado) {
      setError('El alimento seleccionado no está disponible.')
      return
    }

    const cantidad = Number(cantidadDonada)

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      setError('La cantidad debe ser un número entero mayor que cero.')
      return
    }

    if (cantidad > alimentoSeleccionado.cantidad) {
      setError('La cantidad supera las existencias del alimento.')
      return
    }

    try {
      setEnviando(true)

      const hoy = new Date()

      const fechaLocal = [
        hoy.getFullYear(),
        String(hoy.getMonth() + 1).padStart(2, '0'),
        String(hoy.getDate()).padStart(2, '0')
      ].join('-')

      await api.post('/donaciones', {
        alimento: {
          id: Number(alimentoId)
        },
        cantidadDonada: cantidad,
        fechaDonacion: fechaLocal
      })

      setMensaje('¡Donación registrada correctamente!')

      setAlimentoId('')
      setCantidadDonada('')

      await obtenerDatos()

    } catch (error) {
      console.error(error)

      const respuesta = error.response?.data

      setError(
        typeof respuesta === 'string'
          ? respuesta
          : respuesta?.message || 'No fue posible registrar la donación.'
      )

    } finally {
      setEnviando(false)
    }
  }

  // ELIMINAR DONACIÓN
  const eliminarDonacion = async (id) => {

    const confirmar = window.confirm(
      '¿Estás seguro de eliminar esta donación?'
    )

    if (!confirmar) return

    setMensaje('')
    setError('')

    try {
      await api.delete(`/donaciones/${id}`)

      setMensaje('Donación eliminada correctamente.')

      await obtenerDatos()

    } catch (error) {
      console.error(error)
      setError('No fue posible eliminar la donación.')
    }
  }

  // VALIDAR ROL
  if (!esDonante && !esAdmin && !esBeneficiario) {
    return (
      <main className="pagina">
        <h2>Acceso restringido</h2>
        <p>No tienes permisos para consultar este módulo.</p>
      </main>
    )
  }

  return (
    <main className="pagina">

      <header className="encabezado-modulo">
        <h2>Gestión de donaciones</h2>

        <p>
          Administra y consulta las donaciones de alimentos de ReAlimenta.
        </p>
      </header>

      {mensaje && (
        <p className="mensaje-exito">{mensaje}</p>
      )}

      {error && (
        <p className="mensaje-error">{error}</p>
      )}

      {/* FORMULARIO DEL DONANTE */}

      {esDonante && (
        <section className="formulario-alimentos">

          <h3>Registrar una donación</h3>

          <form onSubmit={registrarDonacion}>

            <label>Selecciona un alimento</label>

            <select
              value={alimentoId}
              onChange={(e) => {
                setAlimentoId(e.target.value)
                setCantidadDonada('')
              }}
              disabled={enviando}
              required
            >

              <option value="">
                Selecciona un alimento
              </option>

              {alimentosDisponibles.map(alimento => (

                <option key={alimento.id} value={alimento.id}>
                  {alimento.nombre} - Disponible: {alimento.cantidad}
                </option>

              ))}

            </select>

            {alimentoId && (
              <p>
                Cantidad disponible: {
                  alimentosDisponibles.find(
                    alimento => alimento.id === Number(alimentoId)
                  )?.cantidad
                }
              </p>
            )}

            <label>Cantidad que deseas donar</label>

            <input
              type="number"
              min="1"
              step="1"
              max={
                alimentosDisponibles.find(
                  alimento => alimento.id === Number(alimentoId)
                )?.cantidad || ''
              }
              value={cantidadDonada}
              onChange={(e) => setCantidadDonada(e.target.value)}
              placeholder="Ejemplo: 10"
              disabled={enviando}
              required
            />

            <button
              type="submit"
              disabled={enviando || alimentosDisponibles.length === 0}
            >
              {enviando ? 'Registrando...' : 'Registrar donación'}
            </button>

          </form>

          {alimentosDisponibles.length === 0 && (
            <p>
              No tienes alimentos disponibles para donar.
            </p>
          )}

        </section>
      )}

      {/* LISTADO DE DONACIONES */}

      <section className="seccion-registros">

        <h3>
          {esDonante
            ? 'Mis donaciones'
            : esAdmin
              ? 'Todas las donaciones'
              : 'Donaciones disponibles'}
        </h3>

        {cargando ? (

          <p>Cargando donaciones...</p>

        ) : donaciones.length === 0 ? (

          <p>No hay donaciones registradas.</p>

        ) : (

          <div className="contenedor-tarjetas">

            {donaciones.map(donacion => (

              <article className="tarjeta" key={donacion.id}>

                <h4>
                  {donacion.alimento?.nombre || 'Alimento'}
                </h4>

                {esAdmin && (
                  <p>
                    Donante: {
                      donacion.donante?.nombre || 'No disponible'
                    }
                  </p>
                )}

                <p>
                  Cantidad donada: {donacion.cantidadDonada}
                </p>

                <p>
                  Cantidad disponible: {donacion.cantidadDisponible}
                </p>

                <p>
                  Fecha: {donacion.fechaDonacion}
                </p>

                <span className="estado">
                  {donacion.estado}
                </span>

                {esAdmin && (
                  <div className="acciones-alimento">

                    <button
                      className="btn-eliminar"
                      onClick={() => eliminarDonacion(donacion.id)}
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

    </main>
  )
}

export default Donaciones
