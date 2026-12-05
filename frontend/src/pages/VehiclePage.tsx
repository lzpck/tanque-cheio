import type { Vehicle } from "../api/types";
import VehicleForm from "../components/VehicleForm";

// Cadastro do carro (mostrado quando o usuário ainda não tem nenhum). A página só cuida do
// título e do texto de abertura; os campos e o envio ficam no VehicleForm, que a tela de
// edição também usa.
export default function VehiclePage({ onSaved }: { onSaved: (vehicle: Vehicle) => void }) {
  return (
    <main className="page page--narrow">
      <section className="panel">
        <h1 className="page__title">Cadastre seu carro</h1>
        <p className="panel__lead">Para começar a registrar abastecimentos, conte-nos qual é o seu carro.</p>
        <VehicleForm submitLabel="Salvar carro" onSaved={onSaved} />
      </section>
    </main>
  );
}
