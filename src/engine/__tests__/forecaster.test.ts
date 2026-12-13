import { describe, expect, it } from 'vitest'
import { campusData, generateCampus, menus } from '../../data/campusData.ts'
import { backtest, forecast, metrics, outcome, plan, quantile, ridge, termScale } from '../forecaster.ts'
import { csv } from '../../format.ts'

describe('Synthetic Campus Dataset', () => {
  it('recreates 360 positive integer counts', () => {
    expect(generateCampus()).toEqual(campusData)
    expect(campusData).toHaveLength(90)
    for (const day of campusData) {
      expect(day.demand).toHaveLength(4)
      expect(day.demand.every((n) => Number.isInteger(n) && n > 0)).toBe(true)
    }
  })
})

describe('forecasting and production', () => {
  it('leaves the intercept unpenalized and shrinks a known slope', () => {
    const [a, b] = ridge(
      [
        [1, -1],
        [1, 0],
        [1, 1],
      ],
      [1, 4, 7],
      1,
    )
    expect(a).toBeCloseTo(4)
    expect(b).toBeCloseTo(2)
  })
  it('uses the last seven observations only for the moving average', () => {
    const history = campusData.slice(0, 8).map((d, i) => ({ ...d, demand: [i || 100] }))
    expect(forecast(history, campusData[8], 0).average).toBe(4)
  })
  it('does not train on the day being predicted', () => {
    const first = forecast(campusData.slice(0, 60), campusData[60], 1)
    const changed = { ...campusData[60], demand: [0, 0, 0, 0] }
    expect(forecast(campusData.slice(0, 60), changed, 1)).toEqual(first)
    expect(backtest(0.6)[2].rows[1].qty).toBe(quantile(first.samples, 0.6))
  })
  it('minimizes empirical asymmetric loss at the critical quantile', () => {
    const demands = [1, 2, 4, 6, 9]
    const loss = (n: number) => demands.reduce((s, d) => s + outcome(menus[0], n, d, 0.75).cost, 0)
    const q = quantile(demands, 0.75)
    expect(q).toBe(6)
    expect(loss(q)).toBeCloseTo(Math.min(...Array.from({ length: 11 }, (_, i) => loss(i))))
  })
  it('respects overrides and orders intervals and batches', () => {
    const low = plan(campusData[0], 0.1, [0])
    const high = plan(campusData[0], 0.9, [])
    expect(low[0].selected.waste).toBe(0)
    expect(low[0].qty).toBe(0)
    high.forEach((p, i) => {
      expect(p.p10).toBe(low[i].recommended)
      expect(p.p90).toBe(p.recommended)
      expect(p.p50 >= p.p10 && p.p50 <= p.p90).toBe(true)
      expect(p.optimal.cost).toBeLessThanOrEqual(p.fixed.cost + 1e-8)
    })
  })
})

describe('impact accounting', () => {
  it('computes meal errors, weight, carbon and penalty without offsetting shortages', () => {
    const menu = { ...menus[0], kg: 0.5, cost: 2, carbon: 3 }
    const score = metrics([
      { ...outcome(menu, 13, 10, 0.75), error: 3 },
      { ...outcome(menu, 6, 10, 0.75), error: -4 },
    ])
    expect(score.mae).toBe(3.5)
    expect(score.rmse).toBeCloseTo(Math.sqrt(12.5))
    expect(score.waste).toBe(3)
    expect(score.shortage).toBe(4)
    expect(score.kg).toBe(1.5)
    expect(score.carbon).toBe(4.5)
    expect(score.ingredients).toBe(6)
    expect(score.cost).toBe(30)
  })
  it('reproduces the default 30-day validation and semester projection', () => {
    const [fixed, avg, loop] = backtest(0.6)
    expect(loop.rows).toHaveLength(120)
    expect([fixed.mae, avg.mae, loop.mae]).toEqual([22.4, 22, 7.3])
    expect(loop.rmse).toBeCloseTo(8.800568)
    expect([fixed.waste, avg.waste, loop.waste]).toEqual([1747, 1281, 624])
    expect([fixed.shortage, avg.shortage, loop.shortage]).toEqual([941, 1359, 291])
    expect(fixed.kg - loop.kg).toBeCloseTo(484.36)
    expect(fixed.carbon - loop.carbon).toBeCloseTo(1308.92)
    expect(fixed.cost - loop.cost).toBeCloseTo(5350.05)
    expect((fixed.ingredients - loop.ingredients) * termScale).toBeCloseTo(9654.75)
  })
  it('escapes CSV labels and preserves numeric cells', () => {
    expect(
      csv([
        ['a,"b"', 2],
        ['c', 0],
      ]),
    ).toBe('"a,""b""",2\r\n"c",0')
  })
})
