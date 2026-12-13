import { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { events, menus, weekdays, weathers } from './data/campusData'
import type { Conditions } from './data/campusData'
import { backtest, plan, total } from './engine/forecaster'
import type { Plan } from './engine/forecaster'
import { Dish, Icon, Landscape, Logo } from './Art'
import { Analysis } from './Analysis'
import { download, fmt, money } from './format'
import './style.css'

const scenarios = [
  {
    name: 'Rainy Exam Week',
    icon: 'rain',
    weekday: 'Friday',
    weather: 'Rainy',
    temperature: 15,
    event: 'Exam Week',
  },
  {
    name: 'Sunny Open Campus',
    icon: 'sun',
    weekday: 'Friday',
    weather: 'Sunny',
    temperature: 26,
    event: 'Open Campus',
  },
  {
    name: 'Cold Monday',
    icon: 'snow',
    weekday: 'Monday',
    weather: 'Cold Snap',
    temperature: 5,
    event: 'Normal',
  },
] as const
const screens = [
  ['Prep Planner', 'planner', 'Tomorrow’s Prep Planner'],
  ['Backtest', 'test', 'Semester Holdout Backtest'],
  ['Impact Lab', 'lab', 'Impact & Sustainability Lab'],
] as const
const matches = (a: Conditions, b: Conditions) =>
  a.weekday === b.weekday &&
  a.event === b.event &&
  a.weather === b.weather &&
  a.temperature === b.temperature

function Priority({ value, change }: { value: number; change: (v: number) => void }) {
  return (
    <label className="priority">
      <span>
        Cost priority{' '}
        <strong>
          {100 - value} / {value}
        </strong>
      </span>
      <input
        type="range"
        min="10"
        max="90"
        step="5"
        value={value}
        aria-valuetext={value + '% shortage, ' + (100 - value) + '% waste'}
        onChange={(e) => change(+e.target.value)}
      />
      <small>
        Waste <span>Stockouts</span>
      </small>
    </label>
  )
}

function Planner({
  rows,
  edit,
  reset,
}: {
  rows: Plan
  edit: (index: number, qty?: number) => void
  reset: () => void
}) {
  const fixed = total(rows.map((r) => r.fixed))
  const current = total(rows.map((r) => r.selected))
  const custom = rows.some((r) => r.qty !== r.recommended)
  const meals = rows.reduce((s, r) => s + r.qty, 0)
  const largest = rows.reduce((a, b) =>
    Math.abs(a.qty - a.menu.fixed) >= Math.abs(b.qty - b.menu.fixed) ? a : b,
  )
  const shift = largest.qty - largest.menu.fixed
  const stats = [
    [custom ? 'Your batch' : 'Recommended prep', fmt(meals), 'meals'],
    ['Waste avoided', fmt(fixed.kg - current.kg, 1), 'kg'],
    ['CO₂e avoided', fmt(fixed.carbon - current.carbon, 1), 'kg'],
    ['Ingredient savings', money(fixed.ingredients - current.ingredients), ''],
  ]
  return (
    <>
      <section className="banner">
        <Landscape />
        <div className="relative">
          <div className="eyebrow">
            <Icon name="leaf" size={16} /> Expected impact <span>vs. fixed batch</span>
          </div>
          <div className="stats" aria-live="polite">
            {stats.map(([label, value, unit]) => (
              <div key={label}>
                <small>{label}</small>
                <b>
                  {value} <em>{unit}</em>
                </b>
              </div>
            ))}
          </div>
        </div>
      </section>
      <p className="insight">
        <strong>Expected unmet meals</strong> {fmt(fixed.shortage, 1)} fixed → {fmt(current.shortage, 1)}{' '}
        planned.
        {shift !== 0 && (
          <>
            {' '}
            The biggest change is {Math.abs(shift)} {shift > 0 ? 'more' : 'fewer'} servings of{' '}
            {largest.menu.name}.
          </>
        )}
      </p>
      <div className="heading flex items-center justify-between gap-3">
        <h2>Menu breakdown</h2>
        <button className="link" onClick={reset} disabled={!custom}>
          <Icon name="reset" size={15} /> Reset quantities
        </button>
      </div>
      <div className="cards grid gap-4">
        {rows.map(({ menu, p10, p50, p90, qty, recommended, selected, fixed: base }, i) => (
          <article key={menu.name} className="panel card">
            <div className="flex items-center gap-3">
              <Dish index={i} />
              <div>
                <h3>{menu.name}</h3>
                <small>{menu.kind}</small>
              </div>
            </div>
            <div className="pair">
              <span>Forecast · P50</span>
              <b>{p50} meals</b>
            </div>
            <div className="pair">
              <span>P10 – P90</span>
              <b>
                {p10} – {p90}
              </b>
            </div>
            <div className="batch">
              <div className="flex items-center justify-between">
                <label htmlFor={'qty' + i}>{qty === recommended ? 'Recommended' : 'Your batch'}</label>
                <strong>{qty}</strong>
              </div>
              <input
                id={'qty' + i}
                aria-label={menu.name + ' meals to prepare'}
                type="range"
                min="0"
                max={Math.max(2 * menu.fixed, p90 + 30)}
                value={qty}
                onChange={(e) => edit(i, +e.target.value)}
              />
              <small>
                Fixed {menu.fixed}
                <button onClick={() => edit(i)} disabled={qty === recommended}>
                  Use {recommended} {qty === recommended ? '✓' : '↩'}
                </button>
              </small>
            </div>
            <div className="pair">
              <span>Expected waste</span>
              <b>{fmt(selected.kg, 1)} kg</b>
            </div>
            <div className="pair">
              <span>Unmet meals</span>
              <b>{fmt(selected.shortage, 1)}</b>
            </div>
            <div className="pair">
              <span>CO₂e avoided</span>
              <b>{fmt(base.carbon - selected.carbon, 1)} kg</b>
            </div>
          </article>
        ))}
      </div>
      <h2 className="heading">Compare prep choices</h2>
      <div className="panel scroll">
        <table>
          <thead>
            <tr>
              <th>Batch</th>
              <th>Meals</th>
              <th>Expected surplus</th>
              <th>Unmet meals</th>
              <th>Waste</th>
              <th>CO₂e avoided</th>
              <th>Loss saved</th>
            </tr>
          </thead>
          <tbody>
            {(['fixed', 'optimal', 'selected'] as const).map((key, i) => {
              const sum = total(rows.map((r) => r[key]))
              return (
                <tr key={key}>
                  <th>{['Fixed', 'FoodLoop', 'Your plan'][i]}</th>
                  <td>{rows.reduce((s, r) => s + [r.menu.fixed, r.recommended, r.qty][i], 0)}</td>
                  <td>{fmt(sum.waste, 1)}</td>
                  <td>{fmt(sum.shortage, 1)}</td>
                  <td>{fmt(sum.kg, 1)} kg</td>
                  <td>{fmt(fixed.carbon - sum.carbon, 1)} kg</td>
                  <td>{money(fixed.cost - sum.cost, 2)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <p className="note">
        P50 is median demand. P10–P90 spans the central 80% of modeled demand. The kitchen buffer is
        recommended prep minus P50. Adjusting conditions resets manual batches.
      </p>
    </>
  )
}

function App() {
  const [page, setPage] = useState(0)
  const [c, setConditions] = useState<Conditions>(scenarios[0])
  const [weight, setWeight] = useState(60)
  const [manual, setManual] = useState<(number | undefined)[]>([])
  const priority = weight / 100
  const results = useMemo(() => backtest(priority), [priority])
  const rows = useMemo(() => plan(c, priority, manual), [c, priority, manual])
  function configure(next: Conditions) {
    setConditions(next)
    setManual([])
  }
  const slider = (
    <Priority
      value={weight}
      change={(v) => {
        setWeight(v)
        setManual([])
      }}
    />
  )
  function select(key: 'weekday' | 'weather' | 'event', label: string, options: readonly string[]) {
    return (
      <label>
        {label}
        <select value={c[key]} onChange={(e) => configure({ ...c, [key]: e.target.value })}>
          {options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      </label>
    )
  }
  return (
    <>
      <header>
        <div className="wrap topbar">
          <div className="brand">
            <Logo />
            FoodLoop <span>Campus</span>
          </div>
          <nav aria-label="Simulator">
            {screens.map(([name, icon], i) => (
              <button
                key={name}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => setPage(i)}
              >
                <Icon name={icon} />
                {name}
              </button>
            ))}
          </nav>
          <div className="badge">
            <Icon name="data" size={15} /> Synthetic Campus Dataset
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="title flex items-center justify-between gap-4">
          <div>
            <h1>{screens[page][2]}</h1>
            <p>
              {
                [
                  'Set tomorrow’s conditions and fine-tune how many meals to prepare.',
                  'Compare three models on days 61–90, using only earlier observations to train.',
                  'Explore the trade-off between surplus food and unmet demand.',
                ][page]
              }
            </p>
          </div>
          <button className="primary" onClick={() => download(c, priority, rows, results, page === 0)}>
            <Icon name="download" />
            {page === 0 ? 'Export prep sheet' : 'Export backtest'} <span>CSV</span>
          </button>
        </div>
        {page === 0 ? (
          <>
            <div className="presets flex items-center flex-wrap gap-2">
              <b>Quick scenarios</b>
              {scenarios.map((s) => (
                <button key={s.name} aria-pressed={matches(c, s)} onClick={() => configure(s)}>
                  <Icon name={s.icon} size={17} />
                  {s.name}
                </button>
              ))}
              <button onClick={() => setPage(1)}>
                <Icon name="test" size={17} />
                Semester Holdout Backtest
              </button>
            </div>
            <section className="panel conditions">
              {select('weekday', 'Day of week', weekdays)}
              {select('weather', 'Weather', weathers)}
              <label className="temp">
                <span>
                  Temperature <strong>{c.temperature}°C</strong>
                </span>
                <input
                  type="range"
                  min="-2"
                  max="34"
                  value={c.temperature}
                  onChange={(e) => configure({ ...c, temperature: +e.target.value })}
                />
              </label>
              {select('event', 'Campus event', events)}
              {slider}
            </section>
            <Planner
              rows={rows}
              edit={(i, n) => setManual(menus.map((_, j) => (j === i ? n : manual[j])))}
              reset={() => setManual([])}
            />
          </>
        ) : (
          <Analysis results={results} lab={page === 2} slider={slider} />
        )}
        <details className="panel">
          <summary>Model & impact assumptions</summary>
          <p>
            FoodLoop fits a separate ridge regression per menu to weekday, weather, temperature and
            campus event. Residuals give a range of possible demand. Higher stockout priority selects a
            higher demand percentile. Unusual combinations may extrapolate beyond the synthetic history.
          </p>
          <p>
            One wasted serving costs its ingredients. One missed serving carries a modeled penalty of{' '}
            {fmt(priority / (1 - priority), 2)}× that cost. Loss combines both. Savings and avoided
            emissions compare against fixed prep. Negative values indicate an increase.
          </p>
          <p>
            Illustrative inputs created for this simulation, without external measurements. Waste mass ×
            assumed production intensity estimates embodied CO₂e. Packaging, disposal and substitution
            are excluded.
          </p>
          <ul>
            {menus.map((m) => (
              <li key={m.name}>
                {m.name} · {m.kg} kg/meal · {money(m.cost, 2)}/meal · {m.carbon} kg CO₂e/kg food
              </li>
            ))}
          </ul>
        </details>
      </main>
      <footer className="wrap">
        FoodLoop Campus · 90 synthetic days · Simulation only. No measured campus outcomes.
      </footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
