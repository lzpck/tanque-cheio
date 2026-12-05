package com.tanquecheio.vehicle;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;

/**
 * Um carro do usuário. É uma "entidade": cada objeto desta classe corresponde a uma linha da
 * tabela vehicles (veja V2__vehicles.sql, que precisa bater exatamente com os campos abaixo).
 *
 * userId é o "dono" do carro. Guardamos só o número (não o objeto User inteiro) para manter
 * simples: toda consulta usa esse número para separar os dados de cada pessoa.
 */
@Entity
@Table(name = "vehicles")
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 100)
    private String name;

    // Opcionais: null significa "não informado".
    @Column(length = 10)
    private String plate;

    // "year" é palavra delicada em SQL, então a coluna se chama manufacture_year.
    @Column(name = "manufacture_year")
    private Integer year;

    // BigDecimal (e não double) porque é decimal exato: 50.10 litros é exatamente 50.10.
    // NUMERIC(6,2) = até 9999,99 litros, com 2 casas; sobra para qualquer tanque de carro.
    @Column(name = "tank_capacity_liters", nullable = false, precision = 6, scale = 2)
    private BigDecimal tankCapacityLiters;

    // O Hibernate exige um construtor vazio para montar objetos a partir do banco.
    protected Vehicle() {
    }

    public Vehicle(Long userId, String name, String plate, Integer year, BigDecimal tankCapacityLiters) {
        this.userId = userId;
        update(name, plate, year, tankCapacityLiters);
    }

    /** Troca os dados editáveis. O dono (userId) nunca muda. */
    public void update(String name, String plate, Integer year, BigDecimal tankCapacityLiters) {
        this.name = name;
        this.plate = plate;
        this.year = year;
        this.tankCapacityLiters = tankCapacityLiters;
    }

    public Long getId() {
        return id;
    }

    public Long getUserId() {
        return userId;
    }

    public String getName() {
        return name;
    }

    public String getPlate() {
        return plate;
    }

    public Integer getYear() {
        return year;
    }

    public BigDecimal getTankCapacityLiters() {
        return tankCapacityLiters;
    }
}
