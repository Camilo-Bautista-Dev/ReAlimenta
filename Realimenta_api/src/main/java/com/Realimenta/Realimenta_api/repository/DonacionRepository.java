
package com.Realimenta.Realimenta_api.repository;

import com.Realimenta.Realimenta_api.model.Donacion;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface DonacionRepository extends JpaRepository<Donacion, Long> {

    boolean existsByDonante_Id(Long id);

    List<Donacion> findByDonante_Id(Long donanteId);

    List<Donacion> findByEstado(String estado);

    // Bloquear la donación mientras se procesa una aprobación
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT d FROM Donacion d WHERE d.id = :id")
    Optional<Donacion> buscarPorIdConBloqueo(@Param("id") Long id);
}
