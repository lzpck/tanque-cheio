package com.tanquecheio.refueling;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * Repositório dos abastecimentos. O Spring Data monta o SQL a partir do NOME de cada método.
 *
 * Regra de ouro (igual à do VehicleRepository): toda busca inclui o vehicleId. Os métodos
 * herdados (findById, findAll...) ignoram o carro, então o RefuelingService nunca os usa.
 *
 * Nos métodos "...AndIdNot", o último parâmetro é o id do próprio registro, que deve ser
 * ignorado (ao EDITAR, o registro não pode conflitar consigo mesmo). Ao CRIAR, ainda não
 * existe id; o serviço passa NO_ID (-1), que nenhuma linha tem (BIGSERIAL começa em 1).
 */
interface RefuelingRepository extends JpaRepository<Refueling, Long> {

    /** Id que nunca existe no banco: usado para "não ignorar ninguém" ao criar. */
    long NO_ID = -1L;

    // Mais recente primeiro: data desc, depois km desc, depois id desc (desempate estável).
    List<Refueling> findAllByVehicleIdOrderByDateDescOdometerKmDescIdDesc(Long vehicleId);

    /** Busca pelo PAR (id, carro): um id de outro carro não é encontrado, mesmo sendo do mesmo usuário. */
    Optional<Refueling> findByIdAndVehicleId(Long id, Long vehicleId);

    boolean existsByVehicleIdAndOdometerKmAndIdNot(Long vehicleId, int odometerKm, Long id);

    /** Existe algum registro ANTERIOR à data com km maior ou igual ao km informado? (conflito) */
    boolean existsByVehicleIdAndDateBeforeAndOdometerKmGreaterThanEqualAndIdNot(
            Long vehicleId, LocalDate date, int odometerKm, Long id);

    /** Existe algum registro POSTERIOR à data com km menor ou igual ao km informado? (conflito) */
    boolean existsByVehicleIdAndDateAfterAndOdometerKmLessThanEqualAndIdNot(
            Long vehicleId, LocalDate date, int odometerKm, Long id);
}
