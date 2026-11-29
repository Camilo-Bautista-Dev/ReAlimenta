
package com.Realimenta.Realimenta_api;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class GenerarClave {

    public static void main(String[] args) {

        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

        String contrasena = "RealimentaAdmin2026!";

        String claveEncriptada = encoder.encode(contrasena);

        System.out.println("Contraseña cifrada:");
        System.out.println(claveEncriptada);
    }
}
