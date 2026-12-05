package com.tanquecheio.refueling;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Um abastecimento de um carro. Cada objeto = uma linha da tabela refuelings
 * (veja V4__refuelings.sql, que precisa bater exatamente com os campos abaixo).
 *
 * vehicleId guarda só o número do carro (mesmo estilo de Vehicle.userId): o dono do
 * abastecimento é descoberto pelo carro, e o RefuelingService sempre confere o carro antes.
 */
@Entity
@Table(name = "refuelings")
public class Refueling {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "vehicle_id", nullable = false)
    private Long vehicleId;

    // "date" é palavra delicada em alguns bancos, mas o PostgreSQL aceita como nome de coluna.
    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "odometer_km", nullable = false)
    private int odometerKm;

    // NUMERIC(8,3): até 99999,999 litros. Decimal exato, igual ao banco.
    @Column(nullable = false, precision = 8, scale = 3)
    private BigDecimal liters;

    // NUMERIC(10,2): centavos exatos.
    @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;

    // STRING = grava o nome ("GASOLINE"). O padrão (ORDINAL) gravaria 0, 1, 2... e reordenar
    // o enum no código corromperia os dados antigos em silêncio.
    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", nullable = false, length = 20)
    private FuelType fuelType;

    // Opcional: null = não informado.
    @Column(length = 100)
    private String station;

    @Column(name = "full_tank", nullable = false)
    private boolean fullTank;

    // O Hibernate exige um construtor vazio para montar objetos a partir do banco.
    protected Refueling() {
    }

    public Refueling(Long vehicleId, LocalDate date, int odometerKm, BigDecimal liters, BigDecimal totalPrice,
                     FuelType fuelType, String station, boolean fullTank) {
        this.vehicleId = vehicleId;
        update(date, odometerKm, liters, totalPrice, fuelType, station, fullTank);
    }

    /** Troca os dados editáveis. O carro (vehicleId) nunca muda: mover para outro carro não existe. */
    public void update(LocalDate date, int odometerKm, BigDecimal liters, BigDecimal totalPrice,
                       FuelType fuelType, String station, boolean fullTank) {
        this.date = date;
        this.odometerKm = odometerKm;
        this.liters = liters;
        this.totalPrice = totalPrice;
        this.fuelType = fuelType;
        this.station = station;
        this.fullTank = fullTank;
    }

    public Long getId() {
        return id;
    }

    public Long getVehicleId() {
        return vehicleId;
    }

    public LocalDate getDate() {
        return date;
    }

    public int getOdometerKm() {
        return odometerKm;
    }

    public BigDecimal getLiters() {
        return liters;
    }

    public BigDecimal getTotalPrice() {
        return totalPrice;
    }

    public FuelType getFuelType() {
        return fuelType;
    }

    public String getStation() {
        return station;
    }

    public boolean isFullTank() {
        return fullTank;
    }
}
