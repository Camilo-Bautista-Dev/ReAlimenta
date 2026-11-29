
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;
import com.Realimenta.Realimenta_api.repository.DonacionRepository;
import com.Realimenta.Realimenta_api.repository.SolicitudRepository;

import org.springframework.stereotype.Service;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;
import java.util.Locale;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final DonacionRepository donacionRepository;
    private final SolicitudRepository solicitudRepository;
    private final PasswordEncoder passwordEncoder;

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

    // Registro público: solamente DONANTE y BENEFICIARIO.
    public Usuario registrar(Usuario usuario) {

        if (usuarioRepository.existsByCorreo(usuario.getCorreo())) {
            throw new RuntimeException(
                    "El correo ya se encuentra registrado");
        }

        String tipoUsuario = usuario.getTipoUsuario()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!tipoUsuario.equals("DONANTE")
                && !tipoUsuario.equals("BENEFICIARIO")) {
            throw new RuntimeException(
                    "Rol no permitido para registro público");
        }

        usuario.setTipoUsuario(tipoUsuario);

        String contrasenaEncriptada =
                passwordEncoder.encode(usuario.getContrasena());

        usuario.setContrasena(contrasenaEncriptada);

        return usuarioRepository.save(usuario);
    }

    // Listar todos los usuarios.
    public List<Usuario> listarTodos() {
        return usuarioRepository.findAll();
    }

    // Buscar usuario por ID.
    public Optional<Usuario> buscarPorId(Long id) {
        return usuarioRepository.findById(id);
    }

    // Buscar usuario por correo.
    public Optional<Usuario> buscarPorCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo);
    }

    // Eliminar usuario verificando sus relaciones.
    public void eliminar(Long id) {

        Usuario usuario = usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Usuario no encontrado"));

        if (donacionRepository.existsByDonante_Id(id)) {
            throw new RuntimeException(
                    "No se puede eliminar: el usuario tiene donaciones registradas");
        }

        if (solicitudRepository.existsByBeneficiario_Id(id)) {
            throw new RuntimeException(
                    "No se puede eliminar: el usuario tiene solicitudes registradas");
        }

        usuarioRepository.delete(usuario);
    }
}
