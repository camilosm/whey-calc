import { useState } from 'react';

type Numbers = {
  price: number;
  weight: number;
  serving: number;
  protein: number;
  calories: number;
};

type Product = Numbers & { id: string; name: string };

const DEFAULT_NUMBERS: Numbers = { price: 150, weight: 900, serving: 30, protein: 25, calories: 180 };

let nextId = 0;

function newProduct(): Product {
  return { id: String(nextId++), name: '', ...DEFAULT_NUMBERS };
}

// width of each brand column, so inputs and results line up
const COL_WIDTH = 130;
const COL_GAP = 8;
// minimum width of the label column
const LABEL_MIN = 150;

type FieldDef = {
  key: keyof Numbers;
  label: string;
  prefix?: string;
  suffix?: string;
  step?: number;
};

const FIELDS: FieldDef[] = [
  { key: 'price', label: 'Preço do pacote', prefix: 'R$', step: 0.01 },
  { key: 'weight', label: 'Peso do pacote', suffix: 'g' },
  { key: 'serving', label: 'Tamanho da porção', suffix: 'g' },
  { key: 'protein', label: 'Proteína por porção', suffix: 'g' },
  { key: 'calories', label: 'Calorias por porção', suffix: 'kcal' },
];

type MetricDef = {
  label: string;
  prefix?: string;
  suffix?: string;
  digits: number;
  better: 'lower' | 'higher';
  compute: (p: Numbers) => number;
};

const METRICS: MetricDef[] = [
  {
    label: 'Preço por kg',
    prefix: 'R$',
    digits: 2,
    better: 'lower',
    compute: (p) => (p.price / p.weight) * 1000,
  },
  {
    label: 'Preço por porção',
    prefix: 'R$',
    digits: 2,
    better: 'lower',
    compute: (p) => (p.price / p.weight) * p.serving,
  },
  {
    label: 'Preço por grama de proteína',
    prefix: 'R$',
    digits: 2,
    better: 'lower',
    compute: (p) => ((p.price / p.weight) * p.serving) / p.protein,
  },
  {
    label: 'Calorias por grama de proteína',
    suffix: 'kcal',
    digits: 1,
    better: 'lower',
    compute: (p) => p.calories / p.protein,
  },
];

// shows a dash instead of NaN/Infinity when an input is zero or empty
function fmt(value: number, digits: number) {
  return Number.isFinite(value)
    ? value.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits })
    : '—';
}

function withUnit(text: string, prefix?: string, suffix?: string) {
  return [prefix, text, suffix].filter(Boolean).join(' ');
}

function displayName(p: Product, index: number) {
  return p.name.trim() || `Produto ${index + 1}`;
}

// indices of the best values: values that can't be calculated are skipped, and
// nothing is highlighted when fewer than two can be compared or they all tie
function bestIndices(values: number[], better: 'lower' | 'higher'): Set<number> {
  const finite = values.filter(Number.isFinite);
  if (finite.length < 2) return new Set();
  const target = better === 'lower' ? Math.min(...finite) : Math.max(...finite);
  const winners = values.flatMap((v, i) => (v === target ? [i] : []));
  return winners.length === finite.length ? new Set() : new Set(winners);
}

function App() {
  const [products, setProducts] = useState<Product[]>(() => [newProduct()]);

  const multi = products.length > 1;
  // rows never shrink below this, so with many brands the panels scroll sideways instead of squashing
  const rowMinWidth = LABEL_MIN + products.length * (COL_WIDTH + COL_GAP);
  const pageWidth = Math.max(480, rowMinWidth + 80);

  const update = (id: string, patch: Partial<Product>) =>
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)));
  const add = () => setProducts((prev) => [...prev, newProduct()]);
  const remove = (id: string) => setProducts((prev) => prev.filter((p) => p.id !== id));

  const labelStyle = { flex: `1 0 ${LABEL_MIN}px` };

  return (
    <main className="container py-5" style={{ maxWidth: pageWidth }}>
      <h1 className="h2 mb-4 text-white fw-bold">Calculadora de Whey</h1>

      <div className="card shadow border-0 mb-4">
        <div className="card-header fw-semibold bg-secondary text-white d-flex justify-content-between align-items-center">
          <span>Informações do(s) produto(s)</span>
          <button type="button" className="btn btn-sm btn-light" onClick={add}>
            + Adicionar
          </button>
        </div>
        <div className="card-body overflow-x-auto">
          <div className="vstack gap-3" style={{ minWidth: rowMinWidth }}>
            <div className="d-flex align-items-center justify-content-between gap-3">
              <label htmlFor={`name-${products[0].id}`} className="form-label mb-0" style={labelStyle}>
                Nome do produto
              </label>
              <div className="d-flex" style={{ gap: COL_GAP }}>
                {products.map((p, i) => (
                  <div key={p.id} className="input-group flex-nowrap" style={{ width: COL_WIDTH }}>
                    <input
                      id={`name-${p.id}`}
                      type="text"
                      className="form-control"
                      aria-label={`Nome do produto ${i + 1}`}
                      placeholder={`Produto ${i + 1}`}
                      value={p.name}
                      onChange={(e) => update(p.id, { name: e.target.value })}
                    />
                    {multi && (
                      <button
                        type="button"
                        className="btn btn-outline-danger px-2"
                        aria-label={`Remover ${displayName(p, i)}`}
                        title="Remover"
                        onClick={() => remove(p.id)}
                      >
                        x
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {FIELDS.map((f) => (
              <div key={f.key} className="d-flex align-items-center justify-content-between gap-3">
                <label htmlFor={`${f.key}-${products[0].id}`} className="form-label mb-0" style={labelStyle}>
                  {f.label}
                </label>
                <div className="d-flex" style={{ gap: COL_GAP }}>
                  {products.map((p, i) => (
                    <div key={p.id} className="input-group flex-nowrap" style={{ width: COL_WIDTH }}>
                      {f.prefix && <span className="input-group-text">{f.prefix}</span>}
                      <input
                        id={`${f.key}-${p.id}`}
                        type="number"
                        className="form-control"
                        aria-label={multi ? `${f.label} - ${displayName(p, i)}` : undefined}
                        min={0}
                        step={f.step ?? 1}
                        value={p[f.key]}
                        onChange={(e) => update(p.id, { [f.key]: Number(e.target.value) })}
                      />
                      {f.suffix && <span className="input-group-text">{f.suffix}</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="card shadow border-0">
        <div className="card-header fw-semibold bg-success text-white">Resultados</div>
        <div className="overflow-x-auto rounded-bottom">
          <ul className="list-group list-group-flush" style={{ minWidth: rowMinWidth + 32 }}>
            {multi && (
              <li className="list-group-item d-flex justify-content-between align-items-center gap-3">
                <span className="small fw-semibold text-body-secondary" style={labelStyle}>
                  Nome do produto
                </span>
                <div className="d-flex" style={{ gap: COL_GAP }}>
                  {products.map((p, i) => (
                    <span
                      key={p.id}
                      className="text-center small fw-semibold text-body-secondary text-truncate"
                      style={{ width: COL_WIDTH }}
                      title={displayName(p, i)}
                    >
                      {displayName(p, i)}
                    </span>
                  ))}
                </div>
              </li>
            )}
            {METRICS.map((m) => {
              const values = products.map(m.compute);
              const best = bestIndices(values, m.better);
              return (
                <li
                  key={m.label}
                  className="list-group-item d-flex justify-content-between align-items-center gap-3"
                >
                  <span style={labelStyle}>{m.label}</span>
                  <div className="d-flex" style={{ gap: COL_GAP }}>
                    {values.map((v, i) => (
                      <span
                        key={products[i].id}
                        className={`text-center font-monospace rounded py-1 ${
                          best.has(i)
                            ? 'fw-semibold bg-success-subtle text-success-emphasis border border-success'
                            : multi
                              ? 'text-body-secondary'
                              : 'fw-semibold text-success'
                        }`}
                        // transparent border on the other cells keeps them all the same size.
                        style={{ width: COL_WIDTH, border: best.has(i) ? undefined : '1px solid transparent' }}
                      >
                        {withUnit(fmt(v, m.digits), m.prefix, m.suffix)}
                      </span>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </main>
  );
}

export default App;
