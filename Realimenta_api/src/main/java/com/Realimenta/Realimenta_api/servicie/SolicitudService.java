
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.model.Solicitud;
import com.Realimenta.Realimenta_api.model.Donacion;
import com.Realimenta.Realimenta_api.model.Usuario;

import com.Realimenta.Realimenta_api.repository.SolicitudRepository;
import com.Realimenta.Realimenta_api.repository.DonacionRepository;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class SolicitudService {

    private final DonacionRepository donacionRepository;
    private final SolicitudRepository solicitudRepository;
    private final UsuarioRepository usuarioRepository;

    public SolicitudService(
            SolicitudRepository solicitudRepository,
            DonacionRepository donacionRepository,
            UsuarioRepository usuarioRepository) {

        this.solicitudRepository = solicitudRepository;
        this.donacionRepository = donacionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // CREAR SOLICITUD
    public Solicitud guardar(Solicitud solicitud, String correo) {

        Usuario beneficiario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Beneficiario no encontrado"));

        if (solicitud.getDonacion() == null ||
                solicitud.getDonacion().getId() == null) {
            throw new RuntimeException("Debes seleccionar una donación");
        }

        Donacion donacion = donacionRepository.findById(
                solicitud.getDonacion().getId()
        ).orElseThrow(() ->
                new RuntimeException("La donación no existe"));

        if (!"DISPONIBLE".equalsIgnoreCase(donacion.getEstado())) {
            throw new RuntimeException("Esta donación no está disponible");
        }

        Integer cantidad = solicitud.getCantidadSolicitada();

        if (cantidad == null || cantidad <= 0) {
            throw new RuntimeException("La cantidad debe ser mayor que cero");
        }

        if (donacion.getCantidadDisponible() == null ||
                cantidad > donacion.getCantidadDisponible()) {
            throw new RuntimeException("No hay suficiente cantidad disponible");
        }

        solicitud.setBeneficiario(beneficiario);
        solicitud.setDonacion(donacion);
        solicitud.setEstado("PENDIENTE");
        solicitud.setFechaSolicitud(LocalDate.now());

        return solicitudRepository.save(solicitud);
    }

    // APROBAR SOLICITUD
    @Transactional
    public Solicitud aprobar(Long id, String correo, String rol) {

        Solicitud solicitud = solicitudRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("La solicitud no existe"));

        if (!"PENDIENTE".equalsIgnoreCase(solicitud.getEstado())) {
            throw new RuntimeException(
                    "Solo se pueden aprobar solicitudes pendientes");
        }

        Donacion donacion = donacionRepository.buscarPorIdConBloqueo(
                solicitud.getDonacion().getId()
        ).orElseThrow(() ->
                new RuntimeException("La donación no existe"));

        // Verificar permisos del usuario
        if ("DONANTE".equals(rol)) {

            Usuario donante = usuarioRepository.findByCorreo(correo)
                    .orElseThrow(() ->
                            new RuntimeException("Donante no encontrado"));

            if (!donacion.getDonante().getId().equals(donante.getId())) {
                throw new RuntimeException(
                        "No puedes aprobar solicitudes de otros donantes");
            }

        } else if (!"ADMIN".equals(rol)) {
            throw new RuntimeException(
                    "No tienes permisos para aprobar solicitudes");
        }

        Integer disponible = donacion.getCantidadDisponible();
        Integer solicitada = solicitud.getCantidadSolicitada();

        if (disponible == null || solicitada == null ||
                solicitada > disponible) {
            throw new RuntimeException(
                    "No hay suficiente cantidad disponible");
        }

        int nuevaCantidad = disponible - solicitada;

        donacion.setCantidadDisponible(nuevaCantidad);

        if (nuevaCantidad == 0) {
            donacion.setEstado("AGOTADA");
        }

        donacionRepository.save(donacion);

        solicitud.setEstado("APROBADA");

        return solicitudRepository.save(solicitud);
    }

    // RECHAZAR SOLICITUD
    public Solicitud rechazar(Long id, String correo, String rol) {

        Solicitud solicitud = solicitudRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("La solicitud no existe"));

        if (!"PENDIENTE".equalsIgnoreCase(solicitud.getEstado())) {
            throw new RuntimeException(
                    "Solo se pueden rechazar solicitudes pendientes");
        }

        // Verificar permisos del usuario
        if ("DONANTE".equals(rol)) {

            Usuario donante = usuarioRepository.findByCorreo(correo)
                    .orElseThrow(() ->
                            new RuntimeException("Donante no encontrado"));

            if (!solicitud.getDonacion().getDonante()
                    .getId().equals(donante.getId())) {
                throw new RuntimeException(
                        "No puedes rechazar solicitudes de otros donantes");
            }

        } else if (!"ADMIN".equals(rol)) {
            throw new RuntimeException(
                    "No tienes permisos para rechazar solicitudes");
        }

        solicitud.setEstado("RECHAZADA");

        return solicitudRepository.save(solicitud);
    }

    // LISTAR SOLICITUDES SEGÚN EL ROL
    public List<Solicitud> listarPorUsuario(String correo, String rol) {

        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        if ("ADMIN".equals(rol)) {
            return solicitudRepository.findAll();
        }

        if ("BENEFICIARIO".equals(rol)) {
            return solicitudRepository.findByBeneficiario_Id(usuario.getId());
        }

        if ("DONANTE".equals(rol)) {
            return solicitudRepository.findByDonacion_Donante_Id(usuario.getId());
        }

        throw new RuntimeException(
                "No tienes permisos para consultar solicitudes");
    }

    // BUSCAR SOLICITUD POR ID
    public Optional<Solicitud> buscarPorId(
            Long id, String correo, String rol) {

        Optional<Solicitud> resultado = solicitudRepository.findById(id);

        if (resultado.isEmpty()) {
            return Optional.empty();
        }

        Solicitud solicitud = resultado.get();

        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        if ("ADMIN".equals(rol)) {
            return resultado;
        }

        if ("BENEFICIARIO".equals(rol) &&
                solicitud.getBeneficiario().getId().equals(usuario.getId())) {
            return resultado;
        }

        if ("DONANTE".equals(rol) &&
                solicitud.getDonacion().getDonante().getId().equals(usuario.getId())) {
            return resultado;
        }

        throw new RuntimeException(
                "No tienes permiso para consultar esta solicitud");
    }

    // ELIMINAR SOLICITUD
    public void eliminar(Long id) {

        Solicitud solicitud = solicitudRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("La solicitud no existe"));

        solicitudRepository.delete(solicitud);
    }
}
