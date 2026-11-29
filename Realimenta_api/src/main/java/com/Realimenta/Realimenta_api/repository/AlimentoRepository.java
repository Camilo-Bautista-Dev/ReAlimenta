
package com.Realimenta.Realimenta_api.repository;

import com.Realimenta.Realimenta_api.model.Alimento;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface AlimentoRepository extends JpaRepository<Alimento, Long> {

    // Consultar los alimentos publicados por un usuario
    List<Alimento> findByUsuarioId(Long usuarioId);

    // Bloquear el alimento mientras se procesa una donación
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Alimento a WHERE a.id = :id")
    Optional<Alimento> buscarPorIdConBloqueo(@Param("id") Long id);
}
