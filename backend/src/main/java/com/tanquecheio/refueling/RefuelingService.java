package com.tanquecheio.refueling;

import com.tanquecheio.common.ApiException;
import com.tanquecheio.common.NotFoundException;
import com.tanquecheio.consumption.RefuelingData;
import com.tanquecheio.vehicle.Vehicle;
import com.tanquecheio.vehicle.VehicleService;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras dos abastecimentos.
 *
 * Por que as validações de negócio ficam AQUI e não só no banco? O banco consegue recusar
 * um dado ruim, mas só responde "erro de constraint", sem dizer ao usuário o que corrigir, e
 * as regras de data/km nem cabem em um CHECK (dependem de outras linhas). O serviço
 * confere primeiro e devolve uma mensagem clara em português; o banco fica como rede de
 * segurança para o que escapar (por exemplo, duas requisições simultâneas).
 *
 * Todo método público que recebe (vehicleId, userId) começa chamando VehicleService.getOwned:
 * se o carro não é do usuário, a resposta é 404 e nada mais acontece.
 */
@Service
public class RefuelingService {

    private static final String DUPLICATE_KM_MESSAGE =
            "Já existe um abastecimento deste carro com esse km do odômetro";

    /**
     * Fuso em que "hoje" é medido ao validar a data. O Clock do projeto marca UTC, que à noite no
     * Brasil já está no dia seguinte (21h em São Paulo = 00h UTC). Se comparássemos a data digitada
     * com o "hoje" em UTC, um abastecimento feito hoje à noite poderia ser aceito como "de amanhã"
     * por engano, e o contrário também não valeria para quem lança depois das 21h. Por isso
     * convertemos o MESMO relógio para o fuso do dono (o app é de uso pessoal, no Brasil).
     */
    private static final ZoneId APP_ZONE = ZoneId.of("America/Sao_Paulo");

    private final RefuelingRepository repository;
    private final VehicleService vehicleService;
    private final Clock clock;

    public RefuelingService(RefuelingRepository repository, VehicleService vehicleService, Clock clock) {
        this.repository = repository;
        this.vehicleService = vehicleService;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<Refueling> list(Long vehicleId, Long userId) {
        vehicleService.getOwned(vehicleId, userId);
        return repository.findAllByVehicleIdOrderByDateDescOdometerKmDescIdDesc(vehicleId);
    }

    @Transactional
    public Refueling create(Long vehicleId, Long userId, RefuelingRequest request) {
        Vehicle vehicle = vehicleService.getOwned(vehicleId, userId);
        validate(vehicle, request, RefuelingRepository.NO_ID);
        Refueling refueling = new Refueling(vehicleId, request.date(), request.odometerKm(), request.liters(),
                request.totalPrice(), request.fuelType(), request.station(), request.fullTank());
        return saveAndFlush(refueling);
    }

    @Transactional
    public Refueling update(Long vehicleId, Long id, Long userId, RefuelingRequest request) {
        Vehicle vehicle = vehicleService.getOwned(vehicleId, userId);
        Refueling refueling = findInVehicle(id, vehicleId);
        // Passamos o id do próprio registro para ele ser ignorado nas checagens de km/data.
        validate(vehicle, request, id);
        refueling.update(request.date(), request.odometerKm(), request.liters(), request.totalPrice(),
                request.fuelType(), request.station(), request.fullTank());
        return saveAndFlush(refueling);
    }

    @Transactional
    public void delete(Long vehicleId, Long id, Long userId) {
        vehicleService.getOwned(vehicleId, userId);
        repository.delete(findInVehicle(id, vehicleId));
    }

    /**
     * Todos os abastecimentos do carro, no formato que o cálculo de consumo usa.
     *
     * <p>ATENÇÃO: este método recebe só o vehicleId e NÃO confere o dono. Quem chama (a
     * tarefa de estatísticas) é responsável por ter chamado VehicleService.getOwned(vehicleId,
     * userId) antes. Por isso não existe nenhuma rota que o exponha diretamente.
     * A ordem é do mais recente para o mais antigo; o cálculo reordena como precisar.
     */
    @Transactional(readOnly = true)
    public List<RefuelingData> listForVehicle(Long vehicleId) {
        return repository.findAllByVehicleIdOrderByDateDescOdometerKmDescIdDesc(vehicleId).stream()
                .map(r -> new RefuelingData(r.getId(), r.getDate(), r.getOdometerKm(), r.getLiters(),
                        r.getTotalPrice(), r.getFuelType(), r.isFullTank()))
                .toList();
    }

    /**
     * Busca pelo PAR (id, carro), nunca só pelo id. Se buscássemos só pelo id, um usuário
     * poderia pedir /api/vehicles/MEU_CARRO/refuelings/ID_DE_OUTRO_CARRO e mexer num
     * abastecimento que não pertence ao carro da URL. Com o par, esse id "não existe" (404).
     */
    private Refueling findInVehicle(Long id, Long vehicleId) {
        return repository.findByIdAndVehicleId(id, vehicleId)
                .orElseThrow(() -> new NotFoundException("Abastecimento não encontrado"));
    }

    /** Regras de negócio. {@code selfId} é o registro a ignorar (NO_ID ao criar). */
    private void validate(Vehicle vehicle, RefuelingRequest request, Long selfId) {
        Long vehicleId = vehicle.getId();
        int km = request.odometerKm();

        // 0) Data no futuro é quase sempre erro de digitação (2062 em vez de 2026). Barrar aqui
        //    é importante: um abastecimento "de 2062" viraria o mais recente e a regra de
        //    coerência (3) passaria a recusar todos os lançamentos seguintes, culpando o km.
        //    Hoje (no fuso do Brasil) é aceito. withZone() reaproveita o relógio injetado, então
        //    o teste continua podendo fixar a data.
        LocalDate today = LocalDate.now(clock.withZone(APP_ZONE));
        if (request.date().isAfter(today)) {
            throw badRequest("A data do abastecimento não pode ser no futuro. Confira o dia, o mês e o ano");
        }

        // 1) Litros não podem passar do tanque (igual à capacidade é aceito: tanque cheio até a boca).
        if (request.liters().compareTo(vehicle.getTankCapacityLiters()) > 0) {
            throw badRequest("Os litros (" + request.liters().stripTrailingZeros().toPlainString()
                    + ") passam da capacidade do tanque (" + vehicle.getTankCapacityLiters().toPlainString()
                    + " litros). Confira se digitou certo ou, se o tamanho do tanque estiver errado, edite o carro");
        }

        // 2) Km repetido no mesmo carro: dois abastecimentos não podem ter a mesma leitura do odômetro.
        if (repository.existsByVehicleIdAndOdometerKmAndIdNot(vehicleId, km, selfId)) {
            throw badRequest(DUPLICATE_KM_MESSAGE);
        }

        // 3) Coerência entre data e km. O odômetro só cresce com o tempo, então:
        //    - não pode haver registro ANTERIOR com km maior ou igual (o carro "andou para trás");
        //    - não pode haver registro POSTERIOR com km menor ou igual (idem, visto do outro lado).
        //    Olhamos data E km juntos: só o km (ou só a data) não diz qual dos dois está errado.
        //    Na MESMA data não há ordem conhecida entre os abastecimentos, então qualquer km vale
        //    (dois abastecimentos no mesmo dia são possíveis); o km repetido já foi barrado acima.
        if (repository.existsByVehicleIdAndDateBeforeAndOdometerKmGreaterThanEqualAndIdNot(
                vehicleId, request.date(), km, selfId)) {
            throw badRequest("O km informado é menor ou igual ao de um abastecimento em data anterior. "
                    + "O odômetro não pode diminuir com o tempo");
        }
        if (repository.existsByVehicleIdAndDateAfterAndOdometerKmLessThanEqualAndIdNot(
                vehicleId, request.date(), km, selfId)) {
            throw badRequest("O km informado é maior ou igual ao de um abastecimento em data posterior. "
                    + "O odômetro não pode diminuir com o tempo");
        }
    }

    /**
     * Grava e força o envio ao banco AGORA (flush), no fim do método. Assim, se duas requisições
     * simultâneas passarem pela checagem do serviço com o mesmo km, a segunda estoura a
     * constraint UNIQUE aqui, e a traduzimos para o mesmo 400 amigável.
     *
     * Por que é seguro capturar aqui? No PostgreSQL, depois de um erro de SQL a transação
     * fica "envenenada": qualquer comando seguinte falha. Como logo em seguida lançamos uma
     * exceção que desfaz (rollback) a transação inteira, e não rodamos mais nenhuma consulta
     * depois do erro, não há problema. Capturar e continuar usando a transação seria o erro.
     */
    private Refueling saveAndFlush(Refueling refueling) {
        try {
            return repository.saveAndFlush(refueling);
        } catch (DataIntegrityViolationException e) {
            if (isDuplicateOdometer(e)) {
                throw badRequest(DUPLICATE_KM_MESSAGE);
            }
            throw e; // outra violação não prevista: deixa estourar (é um bug, não erro do usuário)
        }
    }

    private static boolean isDuplicateOdometer(DataIntegrityViolationException e) {
        String message = e.getMostSpecificCause().getMessage();
        return message != null && message.contains("uq_refuelings_vehicle_odometer");
    }

    private static ApiException badRequest(String message) {
        return new ApiException(HttpStatus.BAD_REQUEST, message);
    }
}
