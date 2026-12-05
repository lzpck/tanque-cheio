package com.tanquecheio.vehicle;

import com.tanquecheio.common.NotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras do cadastro de carros. Todo método recebe o userId e o repassa ao repositório:
 * assim é impossível, por descuido, tocar no carro de outra pessoa.
 *
 * @Transactional: o que acontece dentro do método é "tudo ou nada" no banco.
 */
@Service
public class VehicleService {

    private final VehicleRepository repository;

    public VehicleService(VehicleRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Vehicle> list(Long userId) {
        return repository.findAllByUserIdOrderByIdAsc(userId);
    }

    @Transactional
    public Vehicle create(Long userId, VehicleRequest request) {
        return repository.save(new Vehicle(
                userId, request.name(), request.plate(), request.year(), request.tankCapacityLiters()));
    }

    @Transactional
    public Vehicle update(Long vehicleId, Long userId, VehicleRequest request) {
        Vehicle vehicle = getOwned(vehicleId, userId);
        vehicle.update(request.name(), request.plate(), request.year(), request.tankCapacityLiters());
        return vehicle; // dentro da transação o Hibernate salva a alteração sozinho
    }

    @Transactional
    public void delete(Long vehicleId, Long userId) {
        repository.delete(getOwned(vehicleId, userId));
    }

    /**
     * Busca o carro SOMENTE se for do usuário. Se não existe OU é de outra pessoa, a resposta é
     * a mesma (404): devolver 403 ("existe, mas não é seu") revelaria que aquele id existe.
     * As próximas tarefas (abastecimentos, estatísticas) usam este método para validar o carro.
     */
    @Transactional(readOnly = true)
    public Vehicle getOwned(Long vehicleId, Long userId) {
        return repository.findByIdAndUserId(vehicleId, userId)
                .orElseThrow(() -> new NotFoundException("Carro não encontrado"));
    }
}
