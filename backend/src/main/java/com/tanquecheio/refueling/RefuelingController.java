package com.tanquecheio.refueling;

import com.tanquecheio.auth.CurrentUser;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/**
 * Porta HTTP dos abastecimentos. Ficam "dentro" do carro na URL
 * (/api/vehicles/{vehicleId}/refuelings) porque um abastecimento não existe sem o carro.
 * O usuário vem do token; o carro vem da URL e é conferido no serviço.
 */
@RestController
@RequestMapping("/api/vehicles/{vehicleId}/refuelings")
public class RefuelingController {

    private final RefuelingService service;

    public RefuelingController(RefuelingService service) {
        this.service = service;
    }

    @GetMapping
    public List<RefuelingResponse> list(@PathVariable Long vehicleId) {
        return service.list(vehicleId, CurrentUser.id()).stream().map(RefuelingResponse::from).toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RefuelingResponse create(@PathVariable Long vehicleId, @Valid @RequestBody RefuelingRequest request) {
        return RefuelingResponse.from(service.create(vehicleId, CurrentUser.id(), request));
    }

    @PutMapping("/{id}")
    public RefuelingResponse update(@PathVariable Long vehicleId, @PathVariable Long id,
                                    @Valid @RequestBody RefuelingRequest request) {
        return RefuelingResponse.from(service.update(vehicleId, id, CurrentUser.id(), request));
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long vehicleId, @PathVariable Long id) {
        service.delete(vehicleId, id, CurrentUser.id());
    }
}
