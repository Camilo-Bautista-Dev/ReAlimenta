
package com.Realimenta.Realimenta_api.security;

import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;

import io.jsonwebtoken.JwtException;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilte extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public JwtAuthenticationFilte(
            JwtService jwtService,
            UsuarioRepository usuarioRepository) {

        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String encabezado = request.getHeader("Authorization");

        // Si no viene el token, continuamos con la petición.
        if (encabezado == null || !encabezado.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = encabezado.substring(7);

        try {

            String correo = jwtService.extraerCorreo(token);

            if (correo != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                Usuario usuario = usuarioRepository
                        .findByCorreo(correo)
                        .orElse(null);

                if (usuario != null &&
                        jwtService.esTokenValido(token, correo)) {

                    // Convertimos el rol del usuario en una autoridad.
                    var autoridades = List.of(
                            new SimpleGrantedAuthority(
                                    "ROLE_" + usuario.getTipoUsuario()
                            )
                    );

                    // Creamos la autenticación del usuario.
                    var autenticacion =
                            new UsernamePasswordAuthenticationToken(
                                    correo,
                                    null,
                                    autoridades
                            );

                    autenticacion.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    SecurityContextHolder.getContext()
                            .setAuthentication(autenticacion);
                }
            }

        } catch (JwtException | IllegalArgumentException e) {

            // Si el token no es válido, no autenticamos al usuario.
            SecurityContextHolder.clearContext();
        }

        filterChain.doFilter(request, response);
    }
}
