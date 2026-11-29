
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;
import com.Realimenta.Realimenta_api.repository.DonacionRepository;
import com.Realimenta.Realimenta_api.repository.SolicitudRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final DonacionRepository donacionRepository;
    private final SolicitudRepository solicitudRepository;
    private final PasswordEncoder passwordEncoder;

    // Constructor: Spring inyecta los repositorios y BCrypt
    public UsuarioService(
            UsuarioRepository usuarioRepository,
            DonacionRepository donacionRepository,
            SolicitudRepository solicitudRepository,
            PasswordEncoder passwordEncoder) {

        this.usuarioRepository = usuarioRepository;
        this.donacionRepository = donacionRepository;
        this.solicitudRepository = solicitudRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Registrar un usuario
    public Usuario registrar(Usuario usuario) {

        if (usuarioRepository.existsByCorreo(usuario.getCorreo())) {
            throw new RuntimeException(
                    "El correo ya se encuentra registrado");
        }

        // Encriptar la contraseña antes de guardarla
        String contrasenaEncriptada =
                passwordEncoder.encode(usuario.getContrasena());

        usuario.setContrasena(contrasenaEncriptada);

        return usuarioRepository.save(usuario);
    }

    // Listar todos los usuarios
    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    // Buscar usuario por ID
    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    // Buscar usuario por correo
    public Optional<Usuario> buscarPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo);
    }

    // Eliminar usuario verificando sus relaciones
    public void eliminar(Long id) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        // Verificar si el usuario tiene donaciones
        if (donacionRepository.existsByDonante_Id(id)) {
            throw new RuntimeException(
                    "No se puede eliminar: el usuario tiene donaciones registradas");
        }

        // Verificar si el usuario tiene solicitudes
        if (solicitudRepository.existsByBeneficiario_Id(id)) {
            throw new RuntimeException(
                    "No se puede eliminar: el usuario tiene solicitudes registradas");
        }

        // Si no tiene relaciones, eliminarlo
        usuarioRepository.delete(usuario);
    }
}
