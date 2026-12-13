import type { Conditions } from './data/campusData'
import type { Plan, Results } from './engine/forecaster'

export const fmt = (value: number, digits = 0) =>
  value.toLocaleString('en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  })
export const money = (value: number, digits = 0) =>
  (value < 0 ? '−$' : '$') + fmt(Math.abs(value), digits)

export function csv(rows: (string | number)[][]) {
  return rows
    .map((row) =>
      row
        .map((cell) =>
          typeof cell === 'number' ? Number(cell.toFixed(4)) : '"' + cell.replaceAll('"', '""') + '"',
        )
        .join(','),
    )
    .join('\r\n')
}

export function download(c: Conditions, priority: number, plan: Plan, results: Results, prep: boolean) {
  const content = prep
    ? csv([
        [
          'Dataset',
          'Day',
          'Weather',
          'Celsius',
          'Event',
          'Critical ratio',
          'Menu',
          'Fixed',
          'P10',
          'P50',
          'P90',
          'Recommended',
          'Prepare',
          'Expected surplus',
          'Expected shortage',
          'Expected waste kg',
          'Expected kg CO2e avoided vs fixed',
          'Expected USD loss saved vs fixed',
        ],
        ...plan.map((p) => [
          'Synthetic',
          c.weekday,
          c.weather,
          c.temperature,
          c.event,
          priority,
          p.menu.name,
          p.menu.fixed,
          p.p10,
          p.p50,
          p.p90,
          p.recommended,
          p.qty,
          p.selected.waste,
          p.selected.shortage,
          p.selected.kg,
          p.fixed.carbon - p.selected.carbon,
          p.fixed.cost - p.selected.cost,
        ]),
      ])
    : csv([
        [
          'Dataset',
          'Test days',
          'Critical ratio',
          'Model',
          'MAE',
          'RMSE',
          'Waste meals',
          'Waste kg',
          'Stockouts',
          'Ingredient waste USD',
          'Loss USD',
          'Loss saved USD vs fixed',
          'kg CO2e avoided vs fixed',
        ],
        ...results.map((r) => [
          'Synthetic',
          '61–90',
          priority,
          r.model,
          r.mae,
          r.rmse,
          r.waste,
          r.kg,
          r.shortage,
          r.ingredients,
          r.cost,
          results[0].cost - r.cost,
          results[0].carbon - r.carbon,
        ]),
      ])
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\uFEFF', content], { type: 'text/csv;charset=utf-8' }))
  link.download = prep ? 'foodloop-prep.csv' : 'foodloop-holdout.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
