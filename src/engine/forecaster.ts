import { campusData, events, menus, weekdays, weathers } from '../data/campusData.ts'
import type { CampusDay, Conditions, Menu } from '../data/campusData.ts'

export const models = ['Fixed Batch', '7-Day Moving Average', 'FoodLoop'] as const
export const holdoutDays = 30
export const termScale = (15 * 7) / holdoutDays

export function features(c: Conditions) {
  return [
    1,
    (c.temperature - 18) / 10,
    ...weekdays.map((x) => Number(c.weekday === x)),
    ...weathers.map((x) => Number(c.weather === x)),
    ...events.map((x) => Number(c.event === x)),
  ]
}

const dot = (a: number[], b: number[]) => a.reduce((s, x, i) => s + x * b[i], 0)

// Solve the positive definite ridge normal equations by Gauss-Jordan elimination.
export function ridge(x: number[][], y: number[], lambda = 0.6) {
  const columns = x[0].map((_, j) => x.map((row) => row[j]))
  const a = columns.map((col, i) => [
    ...columns.map((other, j) => dot(col, other) + (i === j && i !== 0 ? lambda : 0)),
    dot(col, y),
  ])
  a.forEach((row, i) => {
    const pivot = row[i]
    for (let j = i; j <= a.length; j++) row[j] /= pivot
    a.forEach((other, k) => {
      if (i === k) return
      const factor = other[i]
      for (let j = i; j <= a.length; j++) other[j] -= factor * row[j]
    })
  })
  return a.map((row) => row[a.length])
}

export function quantile(sorted: number[], p: number) {
  return sorted[Math.max(0, Math.min(sorted.length - 1, Math.ceil(p * sorted.length) - 1))]
}

export function forecast(history: CampusDay[], conditions: Conditions, index: number) {
  const y = history.map((d) => d.demand[index])
  const recent = y.slice(-7)
  const average = recent.length
    ? Math.round(recent.reduce((a, b) => a + b, 0) / recent.length)
    : menus[index].fixed
  if (history.length < 14) return { average, samples: [average] }
  const x = history.map(features)
  const beta = ridge(x, y)
  const center = dot(features(conditions), beta)
  const scale = Math.sqrt(y.length / Math.max(5, y.length - 13))
  const samples = y
    .map((actual, i) => Math.max(0, Math.round(center + scale * (actual - dot(x[i], beta)))))
    .sort((a, b) => a - b)
  return { average, samples }
}

export function outcome(menu: Menu, qty: number, demand: number, priority: number) {
  const waste = Math.max(0, qty - demand)
  const shortage = Math.max(0, demand - qty)
  const kg = waste * menu.kg
  const ingredients = waste * menu.cost
  return {
    waste,
    shortage,
    kg,
    carbon: kg * menu.carbon,
    ingredients,
    cost: ingredients + (shortage * menu.cost * priority) / (1 - priority),
  }
}

type Impact = ReturnType<typeof outcome>
export function total(values: Impact[], divisor = 1): Impact {
  const sum = (key: keyof Impact) => values.reduce((s, v) => s + v[key], 0) / divisor
  return {
    waste: sum('waste'),
    shortage: sum('shortage'),
    kg: sum('kg'),
    carbon: sum('carbon'),
    ingredients: sum('ingredients'),
    cost: sum('cost'),
  }
}

export function plan(conditions: Conditions, priority: number, overrides: (number | undefined)[]) {
  return menus.map((menu, i) => {
    const { samples } = forecast(campusData, conditions, i)
    const recommended = quantile(samples, priority)
    const qty = overrides[i] ?? recommended
    const expected = (n: number) =>
      total(
        samples.map((d) => outcome(menu, n, d, priority)),
        samples.length,
      )
    return {
      menu,
      p10: quantile(samples, 0.1),
      p50: quantile(samples, 0.5),
      p90: quantile(samples, 0.9),
      recommended,
      qty,
      fixed: expected(menu.fixed),
      optimal: expected(recommended),
      selected: expected(qty),
    }
  })
}

const rolling = campusData.map((day, i) => {
  const history = campusData.slice(0, i)
  return menus.map((_, j) => forecast(history, day, j))
})

export function backtest(priority: number) {
  return models.map((model, m) => {
    const series = campusData.map((day, i) => {
      const rows = menus.map((menu, j) => {
        const { samples, average } = rolling[i][j]
        const point = [menu.fixed, average, quantile(samples, 0.5)][m]
        const qty = m === 2 ? quantile(samples, priority) : point
        const actual = day.demand[j]
        return {
          ...outcome(menu, qty, actual, priority),
          error: point - actual,
          qty,
          actual,
          point,
          menu: menu.name,
          weather: day.weather,
        }
      })
      return {
        day: day.day,
        rows,
        actual: rows.reduce((s, r) => s + r.actual, 0),
        qty: rows.reduce((s, r) => s + r.qty, 0),
      }
    })
    const rows = series.slice(-holdoutDays).flatMap((d) => d.rows)
    return { model, series, rows, ...metrics(rows) }
  })
}

export function metrics(rows: (Impact & { error: number })[]) {
  return {
    ...total(rows),
    mae: rows.reduce((s, r) => s + Math.abs(r.error), 0) / rows.length,
    rmse: Math.sqrt(rows.reduce((s, r) => s + r.error ** 2, 0) / rows.length),
  }
}

export type Results = ReturnType<typeof backtest>
export type Plan = ReturnType<typeof plan>
