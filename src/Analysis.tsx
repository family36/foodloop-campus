import { useState } from 'react'
import type { ReactNode } from 'react'
import { menus, weathers } from './data/campusData'
import { termScale, total } from './engine/forecaster'
import type { Results } from './engine/forecaster'
import { fmt, money } from './format'
import { Icon } from './Art'

function Timeline({ results }: { results: Results }) {
  const [day, setDay] = useState(61)
  const lines = [
    { label: 'Actual demand', color: '#28344b', data: results[0].series.map((d) => d.actual) },
    { label: 'Fixed batch', color: '#d78725', data: results[0].series.map((d) => d.qty) },
    { label: 'FoodLoop prep', color: '#12855d', data: results[2].series.map((d) => d.qty) },
  ]
  const top = Math.ceil(Math.max(...lines.flatMap((l) => l.data)) / 200) * 200
  const x = (i: number) => 50 + (i * 920) / 89
  const y = (n: number) => 235 - (215 * n) / top
  return (
    <section className="panel analysis">
      <h2>90 days of dining</h2>
      <div className="legend flex items-center flex-wrap gap-4">
        <b>Day {day}</b>
        {lines.map((l) => (
          <span key={l.label} style={{ color: l.color }}>
            {l.label} <b>{l.data[day - 1]}</b>
          </span>
        ))}
      </div>
      <div className="scroll">
        <svg
          viewBox="0 0 1000 270"
          className="chart"
          role="img"
          aria-label="Daily meals across all four menus. Select a day using the slider below."
          onPointerMove={(event) => {
            const rect = event.currentTarget.getBoundingClientRect()
            const px = ((event.clientX - rect.left) * 1000) / rect.width
            setDay(Math.max(1, Math.min(90, 1 + Math.round(((px - 50) * 89) / 920))))
          }}
        >
          <rect x={x(60)} y="14" width={970 - x(60)} height="221" fill="#eef8e7" />
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <text x="40" y={y((top * i) / 4) + 5} textAnchor="end">
                {(top * i) / 4}
              </text>
              <path stroke="#dfe6e1" d={'M50 ' + y((top * i) / 4) + 'H970'} />
            </g>
          ))}
          {[1, 15, 30, 45, 61, 75, 90].map((d) => (
            <text key={d} x={x(d - 1)} y="258" textAnchor="middle">
              {d}
            </text>
          ))}
          {lines.map((l, i) => (
            <polyline
              key={l.label}
              fill="none"
              stroke={l.color}
              strokeWidth="2.8"
              strokeLinejoin="round"
              strokeDasharray={i === 1 ? '7 5' : undefined}
              points={l.data.map((n, j) => x(j) + ',' + y(n)).join(' ')}
            />
          ))}
          <path stroke="#55665e" d={'M' + x(day - 1) + ' 14v221'} />
          {lines.map((l) => (
            <circle
              key={l.label}
              cx={x(day - 1)}
              cy={y(l.data[day - 1])}
              fill={l.color}
              r="5"
              stroke="white"
            />
          ))}
        </svg>
      </div>
      <input
        type="range"
        min="1"
        max="90"
        value={day}
        aria-label="Inspect day"
        onChange={(e) => setDay(+e.target.value)}
      />
      <p className="note">
        Daily meal totals. Green shading marks the holdout. Days 1–14 use a moving average while history
        accumulates, starting with fixed batches.
      </p>
    </section>
  )
}

function Breakdown({ results }: { results: Results }) {
  const [model, setModel] = useState(2)
  const grid = menus.map((m) =>
    weathers.map((w) => total(results[model].rows.filter((r) => r.weather === w && r.menu === m.name))),
  )
  return (
    <section className="panel analysis">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2>Where meals go unmatched</h2>
        <select aria-label="Breakdown model" value={model} onChange={(e) => setModel(+e.target.value)}>
          {results.map((r, i) => (
            <option key={r.model} value={i}>
              {r.model}
            </option>
          ))}
        </select>
      </div>
      <div className="heat grid gap-4">
        {(['waste', 'shortage'] as const).map((key) => {
          const max = Math.max(1, ...grid.flat().map((cell) => cell[key]))
          return (
            <div className="scroll" key={key}>
              <h3>{key === 'waste' ? 'Wasted meals' : 'Stockouts'}</h3>
              <table>
                <thead>
                  <tr>
                    <th>Menu</th>
                    {weathers.map((w) => (
                      <th key={w}>{w}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {menus.map((m, i) => (
                    <tr key={m.name}>
                      <th>{m.name}</th>
                      {grid[i].map((cell, j) => (
                        <td
                          key={j}
                          style={{
                            backgroundColor:
                              'rgba(' +
                              (key === 'waste' ? '232,154,50,' : '80,139,210,') +
                              (cell[key] / max) * 0.48 +
                              ')',
                          }}
                        >
                          {cell[key]}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        })}
      </div>
      <p className="note">
        Holdout totals by weather. Darker cells indicate more meals within each table. Weather
        frequencies differ.
      </p>
    </section>
  )
}

export function Analysis({
  results,
  lab,
  slider,
}: {
  results: Results
  lab: boolean
  slider: ReactNode
}) {
  const [base, , loop] = results
  const semester = [
    ['Surplus meals avoided', fmt((base.waste - loop.waste) * termScale)],
    ['Food waste avoided', fmt((base.kg - loop.kg) * termScale, 1) + ' kg'],
    ['CO₂e avoided', fmt((base.carbon - loop.carbon) * termScale, 1) + ' kg'],
    ['Ingredient savings', money((base.ingredients - loop.ingredients) * termScale)],
  ]
  return (
    <>
      <section className="panel analysis toolbar flex flex-wrap justify-between items-center gap-4">
        <div>
          <h3>Waste cost vs. stockout penalty</h3>
          <p>Change batch sizes and losses across both reports. Forecast errors stay fixed.</p>
        </div>
        {slider}
      </section>
      {lab ? (
        <>
          <h2 className="heading">Projected semester · 15 weeks</h2>
          <div className="cards grid gap-4">
            {semester.map(([label, value], i) => (
              <div key={label} className="panel metric">
                <Icon name={i === 0 ? 'bowl' : i === 3 ? 'money' : 'leaf'} size={24} />
                <b>{value}</b>
                <small>{label}</small>
              </div>
            ))}
          </div>
          <p className="note">
            FoodLoop vs. fixed prep over 105 service days. Each 30-day holdout difference is multiplied
            by {termScale}. Meal equivalents represent avoided surplus, not donations.
          </p>
          <Timeline results={results} />
          <Breakdown results={results} />
        </>
      ) : (
        <>
          <h2 className="heading">30-day validation · {loop.rows.length} menu forecasts</h2>
          <div className="panel scroll">
            <table className="results">
              <thead>
                <tr>
                  <th>Metric</th>
                  {results.map((r) => (
                    <th key={r.model}>{r.model}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  'MAE · meals',
                  'RMSE · meals',
                  'Waste · meals',
                  'Waste · kg',
                  'Stockouts · meals',
                  'Estimated loss',
                  'Estimated cost saved',
                  'CO₂e avoided · kg',
                ].map((label, i) => (
                  <tr key={label}>
                    <th>{label}</th>
                    {results.map((r) => (
                      <td key={r.model}>
                        {
                          [
                            fmt(r.mae, 2),
                            fmt(r.rmse, 2),
                            fmt(r.waste),
                            fmt(r.kg, 2),
                            fmt(r.shortage),
                            money(r.cost, 2),
                            money(base.cost - r.cost, 2),
                            fmt(base.carbon - r.carbon, 2),
                          ][i]
                        }
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="note">
            Mean absolute error and root mean square error score point forecasts per menu per day.
            FoodLoop uses P50 for accuracy and the cost-selected quantile for prep. Loss includes missed
            meal penalties. Savings are relative to fixed batches.
          </p>
          <Timeline results={results} />
        </>
      )}
    </>
  )
}
