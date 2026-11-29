package com.Realimenta.Realimenta_api;

import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.repository.UsuarioRepository;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AdminBootstrap {

    @Bean
    CommandLineRunner convertirUsuarioEnAdmin(UsuarioRepository repository) {
        return args -> {
            Usuario usuario = repository.findByCorreo("admin@realimenta.com")
                    .orElseThrow(() -> new RuntimeException(
                            "No se encontró el usuario admin@realimenta.com"));

            usuario.setTipoUsuario("ADMIN");
            repository.save(usuario);

            System.out.println("USUARIO ADMIN CONFIGURADO CORRECTAMENTE");
        };
    }
}