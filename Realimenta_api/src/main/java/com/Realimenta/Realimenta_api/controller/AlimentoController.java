
package com.Realimenta.Realimenta_api.controller;

import com.Realimenta.Realimenta_api.model.Alimento;
import com.Realimenta.Realimenta_api.servicie.AlimentoService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;

import jakarta.validation.Valid;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/alimentos")
@CrossOrigin(origins = "http://localhost:5173")
public class AlimentoController {

    private final AlimentoService alimentoService;

    public AlimentoController(AlimentoService alimentoService) {
        this.alimentoService = alimentoService;
    }

    // Registrar alimentos: DONANTE y ADMIN.
    @PreAuthorize("hasAnyRole('DONANTE', 'ADMIN')")
    @PostMapping
    public Alimento guardar(
            @Valid @RequestBody Alimento alimento,
            Principal principal) {

        return alimentoService.guardar(
                alimento,
                principal.getName()
        );
    }

    // Consultar todos los alimentos.
    @PreAuthorize("hasAnyRole('DONANTE', 'BENEFICIARIO', 'ADMIN')")
    @GetMapping
    public List<Alimento> listarTodos() {
        return alimentoService.listarTodos();
    }

    // Consultar alimentos propios.
    @PreAuthorize("hasAnyRole('DONANTE', 'ADMIN')")
    @GetMapping("/mis-alimentos")
    public List<Alimento> listarMisAlimentos(Principal principal) {

        return alimentoService.listarPorUsuario(
                principal.getName()
        );
    }

    // Buscar alimento por ID.
    @PreAuthorize("hasAnyRole('DONANTE', 'BENEFICIARIO', 'ADMIN')")
    @GetMapping("/{id}")
    public Optional<Alimento> buscarPorId(@PathVariable Long id) {
        return alimentoService.buscarPorId(id);
    }

    // Actualizar alimento: DONANTE propietario o ADMIN.
    @PreAuthorize("hasAnyRole('DONANTE', 'ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<?> actualizar(
            @PathVariable Long id,
            @Valid @RequestBody Alimento alimento,
            Principal principal) {

        try {

            boolean esAdmin = principal != null &&
                    org.springframework.security.core.context.SecurityContextHolder
                            .getContext()
                            .getAuthentication()
                            .getAuthorities()
                            .stream()
                            .anyMatch(autoridad ->
                                    autoridad.getAuthority().equals("ROLE_ADMIN"));

            Alimento actualizado = alimentoService.actualizar(
                    id,
                    alimento,
                    principal.getName(),
                    esAdmin
            );

            return ResponseEntity.ok(actualizado);

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(e.getMessage());

        }
    }

    // Eliminar alimento: DONANTE propietario o ADMIN.
    @PreAuthorize("hasAnyRole('DONANTE', 'ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminar(
            @PathVariable Long id,
            Principal principal) {

        try {

            boolean esAdmin = org.springframework.security.core.context.SecurityContextHolder
                    .getContext()
                    .getAuthentication()
                    .getAuthorities()
                    .stream()
                    .anyMatch(autoridad ->
                            autoridad.getAuthority().equals("ROLE_ADMIN"));

            alimentoService.eliminar(
                    id,
                    principal.getName(),
                    esAdmin
            );

            return ResponseEntity.ok(
                    "Alimento eliminado correctamente"
            );

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest().body(e.getMessage());

        }
    }
}

