
package com.Realimenta.Realimenta_api.controller;

import com.Realimenta.Realimenta_api.model.Solicitud;
import com.Realimenta.Realimenta_api.servicie.SolicitudService;

import org.springframework.web.bind.annotation.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;

import java.security.Principal;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/solicitudes")
@CrossOrigin(origins = "http://localhost:5173")
public class SolicitudController {

    private final SolicitudService solicitudService;

    public SolicitudController(SolicitudService solicitudService) {
        this.solicitudService = solicitudService;
    }

    // REGISTRAR SOLICITUD
    @PreAuthorize("hasRole('BENEFICIARIO')")
    @PostMapping
    public Solicitud guardar(
            @RequestBody Solicitud solicitud,
            Principal principal) {

        return solicitudService.guardar(
                solicitud,
                principal.getName()
        );
    }

    // APROBAR SOLICITUD
    @PreAuthorize("hasAnyRole('ADMIN', 'DONANTE')")
    @PutMapping("/{id}/aprobar")
    public Solicitud aprobar(
            @PathVariable Long id,
            Principal principal) {

        String rol = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        return solicitudService.aprobar(
                id,
                principal.getName(),
                rol
        );
    }

    // RECHAZAR SOLICITUD
    @PreAuthorize("hasAnyRole('ADMIN', 'DONANTE')")
    @PutMapping("/{id}/rechazar")
    public Solicitud rechazar(
            @PathVariable Long id,
            Principal principal) {

        String rol = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        return solicitudService.rechazar(
                id,
                principal.getName(),
                rol
        );
    }

    // LISTAR SOLICITUDES
    @PreAuthorize("hasAnyRole('ADMIN', 'DONANTE', 'BENEFICIARIO')")
    @GetMapping
    public List<Solicitud> listarTodas(Principal principal) {

        String rol = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        return solicitudService.listarPorUsuario(
                principal.getName(),
                rol
        );
    }

    // BUSCAR SOLICITUD POR ID
    @PreAuthorize("hasAnyRole('ADMIN', 'DONANTE', 'BENEFICIARIO')")
    @GetMapping("/{id}")
    public Optional<Solicitud> buscarPorId(
            @PathVariable Long id,
            Principal principal) {

        String rol = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getAuthorities()
                .iterator()
                .next()
                .getAuthority()
                .replace("ROLE_", "");

        return solicitudService.buscarPorId(
                id,
                principal.getName(),
                rol
        );
    }

    // ELIMINAR SOLICITUD
    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public void eliminar(@PathVariable Long id) {
        solicitudService.eliminar(id);
    }
}
