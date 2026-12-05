package com.tanquecheio.vehicle;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositório = o "arquivo" onde guardamos e buscamos carros. O Spring Data cria a
 * implementação sozinho a partir dos NOMES dos métodos (findByIdAndUserId vira
 * "WHERE id = ? AND user_id = ?").
 *
 * Regra de ouro: toda busca inclui o userId. Os métodos herdados (findById, findAll...)
 * ignoram o dono, então o VehicleService nunca deve usá-los.
 */
interface VehicleRepository extends JpaRepository<Vehicle, Long> {

    List<Vehicle> findAllByUserIdOrderByIdAsc(Long userId);

    Optional<Vehicle> findByIdAndUserId(Long id, Long userId);
}
