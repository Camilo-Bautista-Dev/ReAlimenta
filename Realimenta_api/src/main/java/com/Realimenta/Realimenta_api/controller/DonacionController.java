

package com.Realimenta.Realimenta_api.controller;

import com.Realimenta.Realimenta_api.model.Donacion;
import com.Realimenta.Realimenta_api.servicie.DonacionService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;

import jakarta.validation.Valid;
import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/donaciones")
@CrossOrigin(origins = "http://localhost:5173")
public class DonacionController {

    private final DonacionService donacionService;

    public DonacionController(DonacionService donacionService) {
        this.donacionService = donacionService;
    }

    // REGISTRAR DONACIONES

    @PreAuthorize("hasAnyRole('DONANTE', 'ADMIN')")
    @PostMapping
    public Donacion guardar(
            @Valid @RequestBody Donacion donacion,
            Principal principal) {

        return donacionService.guardar(
                donacion,
                principal.getName()
        );
    }

    // CONSULTAR DONACIONES SEGÚN EL ROL

    @PreAuthorize("hasAnyRole('DONANTE', 'BENEFICIARIO', 'ADMIN')")
    @GetMapping
    public List<Donacion> listarTodas(Principal principal) {

        boolean esAdmin = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

        boolean esDonante = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_DONANTE"));

        if (esAdmin) {
            return donacionService.listarTodas();
        }

        if (esDonante) {
            return donacionService.listarPorDonante(principal.getName());
        }

        return donacionService.listarDisponibles();
    }

    // BUSCAR DONACIÓN POR ID

    @PreAuthorize("hasAnyRole('DONANTE', 'BENEFICIARIO', 'ADMIN')")
    @GetMapping("/{id}")
    public Optional<Donacion> buscarPorId(@PathVariable Long id) {
        return donacionService.buscarPorId(id);
    }

    // ELIMINAR DONACIÓN: SOLAMENTE ADMIN

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<String> eliminar(@PathVariable Long id) {

        donacionService.eliminar(id);

        return ResponseEntity.ok(
                "Donación eliminada correctamente"
        );
    }
}
