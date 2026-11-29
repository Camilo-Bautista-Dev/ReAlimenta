
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.model.Alimento;
import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.AlimentoRepository;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AlimentoService {

    private final AlimentoRepository alimentoRepository;
    private final UsuarioRepository usuarioRepository;

    public AlimentoService(
            AlimentoRepository alimentoRepository,
            UsuarioRepository usuarioRepository) {
        this.alimentoRepository = alimentoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // Registrar alimento asociado al usuario autenticado
    public Alimento guardar(Alimento alimento, String correo) {

        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        alimento.setUsuario(usuario);

        return alimentoRepository.save(alimento);
    }

    // Consultar todos los alimentos
    public List<Alimento> listarTodos() {
        return alimentoRepository.findAll();
    }

    // Consultar alimentos de un usuario
    public List<Alimento> listarPorUsuario(String correo) {

        Usuario usuario = usuarioRepository.findByCorreo(correo)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        return alimentoRepository.findByUsuarioId(usuario.getId());
    }

    // Buscar alimento por ID
    public Optional<Alimento> buscarPorId(Long id) {
        return alimentoRepository.findById(id);
    }

    // Editar alimento verificando su propietario
    @Transactional
    public Alimento actualizar(
            Long id,
            Alimento datos,
            String correo,
            boolean esAdmin) {

        Alimento alimento = alimentoRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Alimento no encontrado"));

        if (!esAdmin) {

            Usuario usuario = usuarioRepository.findByCorreo(correo)
                    .orElseThrow(() ->
                            new RuntimeException("Usuario no encontrado"));

            if (alimento.getUsuario() == null ||
                    !alimento.getUsuario().getId().equals(usuario.getId())) {

                throw new RuntimeException(
                        "No tienes permiso para modificar este alimento");
            }
        }

        alimento.setNombre(datos.getNombre());
        alimento.setDescripcion(datos.getDescripcion());
        alimento.setCantidad(datos.getCantidad());
        alimento.setFechaVencimiento(datos.getFechaVencimiento());
        alimento.setEstado(datos.getEstado());

        return alimentoRepository.save(alimento);
    }

    // Eliminar alimento verificando su propietario
    @Transactional
    public void eliminar(
            Long id,
            String correo,
            boolean esAdmin) {

        Alimento alimento = alimentoRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Alimento no encontrado"));

        if (!esAdmin) {

            Usuario usuario = usuarioRepository.findByCorreo(correo)
                    .orElseThrow(() ->
                            new RuntimeException("Usuario no encontrado"));

            if (alimento.getUsuario() == null ||
                    !alimento.getUsuario().getId().equals(usuario.getId())) {

                throw new RuntimeException(
                        "No tienes permiso para eliminar este alimento");
            }
        }

        alimentoRepository.delete(alimento);
    }
}
