package com.tanquecheio.settings;

import com.tanquecheio.auth.CurrentUser;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Porta HTTP das configurações. Só existe UMA configuração por usuário, então a URL não tem
 * id: /api/settings é sempre "as minhas". O dono vem do token (CurrentUser.id()), nunca do corpo.
 */
@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService service;

    public SettingsController(SettingsService service) {
        this.service = service;
    }

    @GetMapping
    public SettingsResponse get() {
        return SettingsResponse.from(service.forUser(CurrentUser.id()));
    }

    @PutMapping
    public SettingsResponse update(@Valid @RequestBody SettingsRequest request) {
        return SettingsResponse.from(service.update(CurrentUser.id(), request));
    }
}
