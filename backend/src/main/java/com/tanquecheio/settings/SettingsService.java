package com.tanquecheio.settings;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Regras das configurações do usuário.
 *
 * Padrão "get-or-create" (buscar-ou-criar): o usuário nunca "cadastra" suas configurações; na
 * primeira vez que alguém precisa delas, criamos com os valores padrão. Assim quem consome
 * (a tela, e depois o cálculo de consumo) nunca precisa tratar "não tem configuração ainda".
 */
@Service
public class SettingsService {

    private final SettingsRepository repository;

    public SettingsService(SettingsRepository repository) {
        this.repository = repository;
    }

    /**
     * Configurações do usuário; se ainda não existirem, são criadas com os padrões (e gravadas).
     * É a porta de entrada que as próximas tarefas (estatísticas de consumo) devem usar.
     */
    @Transactional
    public UserSettings forUser(Long userId) {
        repository.insertDefaultsIfMissing(userId); // não faz nada se já existir
        return repository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("Configurações não encontradas após criação"));
    }

    /** Substitui os três valores (cria a linha antes, se preciso). */
    @Transactional
    public UserSettings update(Long userId, SettingsRequest request) {
        UserSettings settings = forUser(userId);
        settings.update(request.alertEnabled(), request.minKmPerLiter(), request.maxKmPerLiter());
        return settings; // dentro da transação o Hibernate salva a alteração sozinho
    }
}
