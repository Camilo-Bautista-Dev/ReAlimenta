
import { Link } from 'react-router-dom'

function Inicio() {

    const usuarioActual = JSON.parse(
        sessionStorage.getItem('usuario') || 'null'
    )

    const tipoUsuario = usuarioActual?.tipoUsuario
    const nombreUsuario = usuarioActual?.nombre || 'Usuario'

    const esAdmin = tipoUsuario === 'ADMIN'
    const esDonante = tipoUsuario === 'DONANTE'
    const esBeneficiario = tipoUsuario === 'BENEFICIARIO'

    return (
        <main className="inicio-dashboard">

            {/* BIENVENIDA */}
            <section className="inicio-hero">

                <div className="hero-contenido">

                    <span className="hero-etiqueta">
                        ALIMENTOS QUE TRANSFORMAN VIDAS
                    </span>

                    <h2>
                        ¡Hola, {nombreUsuario}!
                        <br />
                        Bienvenido a <span>ReAlimenta</span>
                    </h2>

                    <p>
                        {esAdmin
                            ? 'Administra y supervisa los procesos de nuestra plataforma para conectar alimentos con quienes más los necesitan.'
                            : esDonante
                                ? 'Gracias por compartir tus alimentos y ayudar a reducir el desperdicio. Cada donación cuenta.'
                                : 'Encuentra alimentos disponibles y conecta con donantes que quieren ayudar a quienes más lo necesitan.'}
                    </p>

                    <Link to="/donaciones" className="boton-hero">
                        {esBeneficiario
                            ? 'Explorar donaciones →'
                            : 'Gestionar donaciones →'}
                    </Link>

                </div>

                <div className="hero-imagen">

                    <div className="hero-icono">🌱</div>

                    <h3>Compartir alimenta esperanzas</h3>

                    <p>
                        Cada donación puede cambiar una vida.
                    </p>

                </div>

            </section>

            {/* ACCESOS PRINCIPALES */}
            <section className="inicio-seccion">

                <div className="inicio-titulo">

                    <span>PLATAFORMA REALIMENTA</span>

                    <h2>¿Qué deseas gestionar?</h2>

                    <p>
                        Accede rápidamente a las herramientas
                        disponibles según tu tipo de usuario.
                    </p>

                </div>

                <div className="inicio-tarjetas">

                    {/* ALIMENTOS */}
                    <Link to="/alimentos" className="inicio-tarjeta">

                        <div className="tarjeta-icono">🥬</div>

                        <h3>Alimentos</h3>

                        <p>
                            {esDonante
                                ? 'Registra y administra los alimentos que deseas donar.'
                                : esAdmin
                                    ? 'Supervisa y administra los alimentos registrados.'
                                    : 'Consulta los alimentos disponibles para su aprovechamiento.'}
                        </p>

                        <span>Ir a alimentos →</span>

                    </Link>

                    {/* DONACIONES */}
                    <Link to="/donaciones" className="inicio-tarjeta">

                        <div className="tarjeta-icono">🤝</div>

                        <h3>Donaciones</h3>

                        <p>
                            {esDonante
                                ? 'Registra donaciones y consulta las que has realizado.'
                                : esAdmin
                                    ? 'Supervisa las donaciones de toda la plataforma.'
                                    : 'Explora las donaciones disponibles para solicitar alimentos.'}
                        </p>

                        <span>Ir a donaciones →</span>

                    </Link>

                    {/* SOLICITUDES */}
                    <Link to="/solicitudes" className="inicio-tarjeta">

                        <div className="tarjeta-icono">📋</div>

                        <h3>Solicitudes</h3>

                        <p>
                            {esBeneficiario
                                ? 'Solicita alimentos y consulta el estado de tus solicitudes.'
                                : esDonante
                                    ? 'Revisa y gestiona las solicitudes de tus donaciones.'
                                    : 'Supervisa y administra todas las solicitudes de alimentos.'}
                        </p>

                        <span>Ir a solicitudes →</span>

                    </Link>

                    {/* USUARIOS: EXCLUSIVO ADMIN */}
                    {esAdmin && (

                        <Link to="/usuarios" className="inicio-tarjeta">

                            <div className="tarjeta-icono">👥</div>

                            <h3>Usuarios</h3>

                            <p>
                                Administra la información y los roles
                                de los usuarios registrados.
                            </p>

                            <span>Ir a usuarios →</span>

                        </Link>

                    )}

                </div>

            </section>

            {/* PROPÓSITO */}
            <section className="inicio-impacto">

                <div>

                    <span>NUESTRO PROPÓSITO</span>

                    <h2>
                        Un alimento aprovechado es una oportunidad para alguien.
                    </h2>

                </div>

                <p>
                    ReAlimenta busca reducir el desperdicio de alimentos
                    y fortalecer la solidaridad entre donantes y
                    organizaciones beneficiarias.
                </p>

            </section>

            {/* PIE DE PÁGINA */}
            <footer className="inicio-footer">

                <h3>ReAlimenta 🌱</h3>

                <p>
                    Conectando alimentos con nuevas oportunidades.
                </p>

                <span>
                    © 2026 ReAlimenta. Todos los derechos reservados.
                </span>

            </footer>

        </main>
    )
}

export default Inicio
