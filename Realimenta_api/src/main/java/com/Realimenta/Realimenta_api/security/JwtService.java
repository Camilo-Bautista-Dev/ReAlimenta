
package com.Realimenta.Realimenta_api.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.util.Date;

@Service
public class JwtService {

    @Value("${app.jwt.secret}")
    private String secret;

    @Value("${app.jwt.expiration}")
    private long expiration;

    // Obtener la clave secreta para firmar los tokens
    private SecretKey obtenerClave() {
        byte[] clave = Decoders.BASE64.decode(secret);
        return Keys.hmacShaKeyFor(clave);
    }

    // Generar un token JWT para un usuario
    public String generarToken(String correo) {

        Date fechaActual = new Date();

        Date fechaExpiracion =
                new Date(fechaActual.getTime() + expiration);

        return Jwts.builder()
                .subject(correo)
                .issuedAt(fechaActual)
                .expiration(fechaExpiracion)
                .signWith(obtenerClave())
                .compact();
    }

    // Extraer el correo almacenado en el token
    public String extraerCorreo(String token) {
        return obtenerClaims(token).getSubject();
    }

    // Obtener la información del token
    private Claims obtenerClaims(String token) {
        return Jwts.parser()
                .verifyWith(obtenerClave())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    // Verificar si el token es válido
    public boolean esTokenValido(String token, String correo) {

        String correoToken = extraerCorreo(token);

        return correoToken.equals(correo)
                && obtenerClaims(token).getExpiration().after(new Date());
    }
}

