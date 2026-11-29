
package com.Realimenta.Realimenta_api.servicie;

import com.Realimenta.Realimenta_api.dto.LoginRequest;
import com.Realimenta.Realimenta_api.dto.LoginResponse;
import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;
import com.Realimenta.Realimenta_api.security.JwtService;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LoginResponse iniciarSesion(LoginRequest request) {

        // Buscar el usuario por su correo
        Usuario usuario = usuarioRepository
                .findByCorreo(request.getCorreo())
                .orElseThrow(() ->
                        new RuntimeException("Correo o contraseña incorrectos"));

        // Verificar la contraseña
        if (!passwordEncoder.matches(
                request.getContrasena(),
                usuario.getContrasena())) {

            throw new RuntimeException("Correo o contraseña incorrectos");
        }

        // Generar el token JWT
        String token = jwtService.generarToken(usuario.getCorreo());

        // Devolver los datos del usuario
        return new LoginResponse(
                token,
                usuario.getId(),
                usuario.getNombre(),
                usuario.getCorreo(),
                usuario.getTipoUsuario()
        );
    }
}
