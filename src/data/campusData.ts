export const weekdays = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
] as const
export const weathers = ['Sunny', 'Rainy', 'Cold Snap'] as const
export const events = ['Normal', 'Exam Week', 'Open Campus', 'Holiday Bridge'] as const

export interface Conditions {
  weekday: (typeof weekdays)[number]
  weather: (typeof weathers)[number]
  event: (typeof events)[number]
  temperature: number
}

export const menus = [
  {
    name: 'Plant-Based Curry',
    kind: 'Rice bowl',
    fixed: 122,
    kg: 0.44,
    cost: 2.15,
    carbon: 1.4,
    heat: -0.45,
    rain: 4,
    cold: 10,
    exam: 9,
    open: 28,
  },
  {
    name: 'Grilled Chicken',
    kind: 'Bento box',
    fixed: 148,
    kg: 0.48,
    cost: 3.2,
    carbon: 4.6,
    heat: 0.15,
    rain: -6,
    cold: -5,
    exam: 17,
    open: 55,
  },
  {
    name: 'Ramen & Gyoza',
    kind: 'Noodle set',
    fixed: 110,
    kg: 0.56,
    cost: 2.65,
    carbon: 3.2,
    heat: -1.1,
    rain: 13,
    cold: 24,
    exam: 12,
    open: 32,
  },
  {
    name: 'Seasonal Salad',
    kind: 'Soup combo',
    fixed: 86,
    kg: 0.36,
    cost: 1.95,
    carbon: 1.2,
    heat: 1.15,
    rain: -12,
    cold: -13,
    exam: -7,
    open: 18,
  },
]
export type Menu = (typeof menus)[number]
export interface CampusDay extends Conditions {
  day: number
  demand: number[]
}

// Independent, reproducible simulation. Only observed demand and conditions enter the fit.
export function generateCampus(): CampusDay[] {
  let seed = 731
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 2 ** 32
  }
  return Array.from({ length: 90 }, (_, i) => {
    const day = i + 1
    const dow = i % 7
    const event = [12, 20, 33, 47, 62, 76, 89].includes(day)
      ? 'Open Campus'
      : [5, 6, 28, 29, 54, 55, 70, 71].includes(day)
        ? 'Holiday Bridge'
        : [15, 43, 79].some((start) => day >= start && day < start + 6)
          ? 'Exam Week'
          : 'Normal'
    const roll = random()
    const weather = roll < 0.19 ? 'Cold Snap' : roll < 0.51 ? 'Rainy' : 'Sunny'
    const temperature = Math.round(
      (weather === 'Cold Snap' ? 7 : weather === 'Rainy' ? 16 : 23) +
        4 * Math.sin(day / 12) +
        random() * 10 -
        5,
    )
    const traffic =
      [1.07, 1.13, 1.09, 1.06, 0.96, 0.72, 0.62][dow] +
      (weather === 'Rainy' ? -0.09 : weather === 'Cold Snap' ? -0.05 : 0.03) +
      (random() - 0.5) * 0.1
    const demand = menus.map((m) => {
      const special =
        event === 'Exam Week'
          ? m.exam
          : event === 'Open Campus'
            ? m.open
            : event === 'Holiday Bridge'
              ? -0.28 * m.fixed
              : 0
      const preference = weather === 'Rainy' ? m.rain : weather === 'Cold Snap' ? m.cold : 0
      const noise = (random() + random() + random() - 1.5) * 14
      return Math.max(
        5,
        Math.round(m.fixed * traffic + special + preference + m.heat * (temperature - 18) + noise),
      )
    })
    return { day, weekday: weekdays[dow], event, weather, temperature, demand }
  })
}

export const campusData = generateCampus()
