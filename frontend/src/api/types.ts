// Tipos que espelham, campo por campo, os DTOs (objetos de resposta/requisição) do backend.
// Por que repetir em vez de gerar automaticamente? Para um projeto pequeno, escrever à mão
// é mais simples de entender. O custo: se o backend mudar um campo, o TypeScript só avisa
// aqui se alguém atualizar este arquivo. Por isso os nomes são exatamente os do Java.
//
// Detalhe: o BigDecimal do Java (dinheiro, litros, km/l) chega no JSON como número comum,
// então no TypeScript vira `number`. Só a exibição arredonda; ver src/format.ts.

/** Tipos de combustível aceitos (o enum FuelType do backend). */
export type FuelType = "GASOLINE" | "ETHANOL" | "DIESEL" | "CNG";

/** VehicleResponse / corpo do VehicleRequest. */
export interface Vehicle {
  id: number;
  name: string;
  plate: string | null;
  year: number | null;
  tankCapacityLiters: number;
}

export interface VehicleInput {
  name: string;
  plate: string | null;
  year: number | null;
  tankCapacityLiters: number;
}

/** RefuelingResponse. `date` é texto "AAAA-MM-DD". */
export interface Refueling {
  id: number;
  date: string;
  odometerKm: number;
  liters: number;
  totalPrice: number;
  fuelType: FuelType;
  station: string | null;
  fullTank: boolean;
  pricePerLiter: number;
}

/** RefuelingRequest: o que enviamos (sem id nem pricePerLiter, que o servidor calcula). */
export interface RefuelingInput {
  date: string;
  odometerKm: number;
  liters: number;
  totalPrice: number;
  fuelType: FuelType;
  station: string | null;
  fullTank: boolean;
}

/** SettingsResponse / SettingsRequest (têm os mesmos três campos). */
export interface Settings {
  alertEnabled: boolean;
  minKmPerLiter: number;
  maxKmPerLiter: number;
}

/** SummaryResponse: tudo é null enquanto não existe nenhum ciclo de consumo. */
export interface Summary {
  averageKmPerLiter: number | null;
  lastKmPerLiter: number | null;
  averageCostPerKm: number | null;
}

/** ConsumptionPoint: um ciclo entre dois abastecimentos de tanque completo. */
export interface ConsumptionPoint {
  date: string;
  kmPerLiter: number;
  costPerKm: number;
  outOfRange: boolean;
}

/** PricePoint: um abastecimento no gráfico de preço por litro. */
export interface PricePoint {
  date: string;
  pricePerLiter: number;
  fuelType: FuelType;
}

/** MonthlySpend: `month` vem como "AAAA-MM". */
export interface MonthlySpend {
  month: string;
  total: number;
}

/** FuelComparison: custo médio por km de um combustível e quantos ciclos entraram na conta. */
export interface FuelComparison {
  fuelType: FuelType;
  averageCostPerKm: number;
  cycles: number;
}
