import { useState } from 'react';

type FieldProps = {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
};

function Field({ id, label, value, onChange, prefix, suffix, step = 1 }: FieldProps) {
  return (
    <div className="d-flex align-items-center justify-content-between gap-3">
      <label htmlFor={id} className="form-label mb-0">
        {label}
      </label>
      <div className="input-group flex-nowrap" style={{ width: 180 }}>
        {prefix && <span className="input-group-text">{prefix}</span>}
        <input
          id={id}
          type="number"
          className="form-control"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
        />
        {suffix && <span className="input-group-text">{suffix}</span>}
      </div>
    </div>
  );
}

// shows a dash instead of NaN/Infinity when an input is zero or empty
function fmt(value: number, digits: number) {
  return Number.isFinite(value) ? value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';
}

function App() {
  const [packagePrice, setPackagePrice] = useState(150);
  const [packageWeightGrams, setPackageWeightGrams] = useState(900);
  const [servingGrams, setServingGrams] = useState(30);
  const [proteinPerServing, setProteinPerServing] = useState(25);
  const [caloriesPerServing, setCaloriesPerServing] = useState(180);

  const pricePerKg = (packagePrice / packageWeightGrams) * 1000;
  const pricePerServing = (pricePerKg / 1000) * servingGrams;
  const pricePerGramProtein = pricePerServing / proteinPerServing;
  const caloriesPerGramProtein = caloriesPerServing / proteinPerServing;

  const results = [
    { label: 'Preço por kg', value: `R$ ${fmt(pricePerKg, 2)}` },
    { label: 'Preço por porção', value: `R$ ${fmt(pricePerServing, 2)}` },
    { label: 'Preço por grama de proteína', value: `R$ ${fmt(pricePerGramProtein, 2)}` },
    { label: 'Calorias por grama de proteína', value: `${fmt(caloriesPerGramProtein, 1)} kcal` },
  ];

  return (
    <main className="container py-5" style={{ maxWidth: 480 }}>
      <h1 className="h2 mb-4 text-white fw-bold">Calculadora de Whey</h1>

      <div className="card shadow border-0 mb-4">
        <div className="card-header fw-semibold bg-secondary text-white">Informações do produto</div>
        <div className="card-body">
          <div className="vstack gap-3">
            <Field
              id="price"
              label="Preço do pacote"
              prefix="R$"
              step={0.01}
              value={packagePrice}
              onChange={setPackagePrice}
            />
            <Field
              id="weight"
              label="Peso do pacote"
              suffix="g"
              value={packageWeightGrams}
              onChange={setPackageWeightGrams}
            />
            <Field
              id="serving"
              label="Tamanho da porção"
              suffix="g"
              value={servingGrams}
              onChange={setServingGrams}
            />
            <Field
              id="protein"
              label="Proteína por porção"
              suffix="g"
              value={proteinPerServing}
              onChange={setProteinPerServing}
            />
            <Field
              id="calories"
              label="Calorias por porção"
              suffix="kcal"
              value={caloriesPerServing}
              onChange={setCaloriesPerServing}
            />
          </div>
        </div>
      </div>

      <div className="card shadow border-0">
        <div className="card-header fw-semibold bg-success text-white">Resultados</div>
        <ul className="list-group list-group-flush">
          {results.map((r) => (
            <li key={r.label} className="list-group-item d-flex justify-content-between">
              <span>{r.label}</span>
              <span className="fw-semibold font-monospace text-success">{r.value}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}

export default App;
