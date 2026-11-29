
package com.Realimenta.Realimenta_api.repository;

import com.Realimenta.Realimenta_api.model.Solicitud;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SolicitudRepository extends JpaRepository<Solicitud, Long> {

    boolean existsByBeneficiario_Id(Long id);

    // Consultar solicitudes de un beneficiario
    List<Solicitud> findByBeneficiario_Id(Long beneficiarioId);

    // Consultar solicitudes relacionadas con las donaciones de un donante
    List<Solicitud> findByDonacion_Donante_Id(Long donanteId);
}
