


package com.Realimenta.Realimenta_api.controller;

import com.Realimenta.Realimenta_api.model.Usuario;
import com.Realimenta.Realimenta_api.servicie.UsuarioService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import jakarta.validation.Valid;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/usuarios")
@CrossOrigin(origins = "http://localhost:5173")
public class UsuarioController {

    private final UsuarioService usuarioService;

    public UsuarioController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    // Registrar usuario: solamente ADMIN.
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping
    public Usuario registrar(@Valid @RequestBody Usuario usuario) {
        return usuarioService.registrar(usuario);
    }

    // Listar usuarios: solamente ADMIN.
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping
    public List<Usuario> listarTodos() {
        return usuarioService.listarTodos();
    }

    // Buscar usuario por ID: solamente ADMIN.
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/{id}")
    public Optional<Usuario> buscarPorId(@PathVariable Long id) {
        return usuarioService.buscarPorId(id);
    }

    // Buscar usuario por correo: solamente ADMIN.
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/correo/{correo}")
    public Optional<Usuario> buscarPorCorreo(@PathVariable String correo) {
        return usuarioService.buscarPorCorreo(correo);
    }

    // Eliminar usuario: solamente ADMIN.
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(@PathVariable Long id) {

        try {
            usuarioService.eliminar(id);

            return ResponseEntity.ok(
                    "Usuario eliminado correctamente"
            );

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }
}
