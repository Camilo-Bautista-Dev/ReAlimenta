
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.model.Alimento;
import com.Realimenta.Realimenta_api.model.Donacion;
import com.Realimenta.Realimenta_api.model.Usuario;

import com.Realimenta.Realimenta_api.repository.AlimentoRepository;
import com.Realimenta.Realimenta_api.repository.DonacionRepository;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class DonacionService {

    private final DonacionRepository donacionRepository;
    private final AlimentoRepository alimentoRepository;
    private final UsuarioRepository usuarioRepository;

    public DonacionService(
            DonacionRepository donacionRepository,
            AlimentoRepository alimentoRepository,
            UsuarioRepository usuarioRepository) {

        this.donacionRepository = donacionRepository;
        this.alimentoRepository = alimentoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // REGISTRAR DONACIÓN
    @Transactional
    public Donacion guardar(Donacion donacion, String correo) {

        // Verificar que exista el donante
        Usuario donante = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Donante no encontrado"));

        // Verificar que se haya seleccionado un alimento
        if (donacion.getAlimento() == null ||
                donacion.getAlimento().getId() == null) {

            throw new RuntimeException("Debes seleccionar un alimento");
        }

        // Consultar y bloquear el alimento durante la transacción
        Alimento alimento = alimentoRepository.buscarPorIdConBloqueo(
                donacion.getAlimento().getId()
        ).orElseThrow(() ->
                new RuntimeException("Alimento no encontrado"));

        // Verificar que el alimento pertenezca al donante
        if (alimento.getUsuario() == null ||
                !alimento.getUsuario().getId().equals(donante.getId())) {

            throw new RuntimeException(
                    "No puedes registrar una donación con un alimento de otro usuario"
            );
        }

        // Verificar que el alimento esté disponible
        if (!"DISPONIBLE".equalsIgnoreCase(alimento.getEstado())) {
            throw new RuntimeException("El alimento no está disponible");
        }

        // Validar la cantidad
        if (donacion.getCantidadDonada() == null ||
                donacion.getCantidadDonada() <= 0) {

            throw new RuntimeException(
                    "La cantidad donada debe ser mayor que cero"
            );
        }

        // Evitar donar más de lo que existe
        if (donacion.getCantidadDonada() > alimento.getCantidad()) {

            throw new RuntimeException(
                    "La cantidad donada supera la cantidad disponible del alimento"
            );
        }

        // Asignar los datos de la donación
        donacion.setDonante(donante);
        donacion.setAlimento(alimento);
        donacion.setCantidadDisponible(donacion.getCantidadDonada());
        donacion.setEstado("DISPONIBLE");

        // Descontar la cantidad donada
        int cantidadRestante =
                alimento.getCantidad() - donacion.getCantidadDonada();

        alimento.setCantidad(cantidadRestante);

        // Marcar como agotado cuando no queden existencias
        if (cantidadRestante == 0) {
            alimento.setEstado("AGOTADO");
        }

        // Guardar los cambios del alimento
        alimentoRepository.save(alimento);

        // Registrar la donación
        return donacionRepository.save(donacion);
    }

    // CONSULTAR TODAS LAS DONACIONES
    public List<Donacion> listarTodas() {
        return donacionRepository.findAll();
    }

    // CONSULTAR DONACIONES DE UN DONANTE
    public List<Donacion> listarPorDonante(String correo) {

        Usuario donante = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Donante no encontrado"));

        return donacionRepository.findByDonante_Id(donante.getId());
    }

    // CONSULTAR DONACIONES DISPONIBLES
    public List<Donacion> listarDisponibles() {
        return donacionRepository.findByEstado("DISPONIBLE");
    }

    // BUSCAR DONACIÓN POR ID
    public Optional<Donacion> buscarPorId(Long id) {
        return donacionRepository.findById(id);
    }

    // ELIMINAR DONACIÓN
    @Transactional
    public void eliminar(Long id) {

        Donacion donacion = donacionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Donación no encontrada"));

        donacionRepository.delete(donacion);
    }
}
