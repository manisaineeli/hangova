/**
 * Realistic India Trip Budget Calibrator.
 * Adjusts for proper room sharing (ceil(travellers / 2)), city pricing tiers,
 * travel style, and island/long-distance transport (e.g., flights to Port Blair).
 */

const CITY_TIER = {
  'port blair': { room: { BUDGET: 2400, BALANCED: 4200, LUXURY: 9500 }, food: { BUDGET: 550, BALANCED: 900, LUXURY: 1800 }, transportPP: { BUDGET: 11500, BALANCED: 15500, LUXURY: 24000 }, label: 'Island destination (flight estimate included)' },
  goa:          { room: { BUDGET: 1800, BALANCED: 3400, LUXURY: 9000 }, food: { BUDGET: 500, BALANCED: 850, LUXURY: 1700 }, transportPP: { BUDGET: 2400,  BALANCED: 4800,  LUXURY: 9500  }, label: 'Coastal leisure tier' },
  manali:       { room: { BUDGET: 1500, BALANCED: 2900, LUXURY: 7800 }, food: { BUDGET: 450, BALANCED: 750, LUXURY: 1500 }, transportPP: { BUDGET: 2200,  BALANCED: 4200,  LUXURY: 8500  }, label: 'Hill station tier' },
  spiti:        { room: { BUDGET: 1600, BALANCED: 3000, LUXURY: 6500 }, food: { BUDGET: 450, BALANCED: 700, LUXURY: 1200 }, transportPP: { BUDGET: 3200,  BALANCED: 5500,  LUXURY: 11000 }, label: 'High-altitude remote tier' },
  munnar:       { room: { BUDGET: 1400, BALANCED: 2800, LUXURY: 7200 }, food: { BUDGET: 400, BALANCED: 700, LUXURY: 1400 }, transportPP: { BUDGET: 1800,  BALANCED: 3400,  LUXURY: 7000  }, label: 'Hill retreat tier' },
  coorg:        { room: { BUDGET: 1500, BALANCED: 2900, LUXURY: 7500 }, food: { BUDGET: 400, BALANCED: 700, LUXURY: 1400 }, transportPP: { BUDGET: 1600,  BALANCED: 3000,  LUXURY: 6200  }, label: 'Estate getaway tier' },
  jaipur:       { room: { BUDGET: 1300, BALANCED: 2700, LUXURY: 8500 }, food: { BUDGET: 380, BALANCED: 680, LUXURY: 1550 }, transportPP: { BUDGET: 1800,  BALANCED: 3800,  LUXURY: 8000  }, label: 'Heritage city tier' },
  ranthambore:  { room: { BUDGET: 1800, BALANCED: 3600, LUXURY: 9500 }, food: { BUDGET: 450, BALANCED: 800, LUXURY: 1700 }, transportPP: { BUDGET: 1800,  BALANCED: 3600,  LUXURY: 7500  }, label: 'Wildlife safari tier' },
  hampi:        { room: { BUDGET: 1100, BALANCED: 2200, LUXURY: 5800 }, food: { BUDGET: 350, BALANCED: 580, LUXURY: 1150 }, transportPP: { BUDGET: 1400,  BALANCED: 2600,  LUXURY: 5200  }, label: 'Budget heritage tier' },
  varanasi:     { room: { BUDGET: 1100, BALANCED: 2300, LUXURY: 6800 }, food: { BUDGET: 320, BALANCED: 550, LUXURY: 1200 }, transportPP: { BUDGET: 1600,  BALANCED: 3500,  LUXURY: 7500  }, label: 'Pilgrimage city tier' },
  rishikesh:    { room: { BUDGET: 1200, BALANCED: 2400, LUXURY: 6500 }, food: { BUDGET: 350, BALANCED: 600, LUXURY: 1250 }, transportPP: { BUDGET: 1500,  BALANCED: 3000,  LUXURY: 6200  }, label: 'Wellness & river tier' },
}

const DEFAULT_TIER = {
  room: { BUDGET: 1300, BALANCED: 2600, LUXURY: 7000 },
  food: { BUDGET: 380, BALANCED: 650, LUXURY: 1400 },
  transportPP: { BUDGET: 1900, BALANCED: 3800, LUXURY: 7800 },
  label: 'Standard India tier',
}

export function calibrateBudget({ destination = '', days = 3, travellers = 2, travelStyle = 'BALANCED', activities = 0, budgetGiven = 0 }) {
  const key = String(destination).trim().toLowerCase()
  const tier = Object.entries(CITY_TIER).find(([k]) => key.includes(k))?.[1] || DEFAULT_TIER
  const style = ['BUDGET', 'BALANCED', 'LUXURY'].includes(String(travelStyle).toUpperCase())
    ? String(travelStyle).toUpperCase()
    : 'BALANCED'

  const d = Math.max(1, Number(days) || 1)
  const p = Math.max(1, Number(travellers) || 1)
  const rooms = Math.max(1, Math.ceil(p / 2))
  const nights = Math.max(1, d - 1)

  const stay = Math.round(rooms * nights * tier.room[style])
  const food = Math.round(p * d * tier.food[style])
  const transport = Math.round(p * tier.transportPP[style])
  const acts = Math.max(0, Math.round(Number(activities) || 0))
  const miscellaneous = Math.round((stay + food + transport + acts) * 0.08)
  const total = stay + food + transport + acts + miscellaneous
  const perPerson = Math.round(total / p)
  const variance = Number(budgetGiven || 0) - total

  return {
    rooms,
    nights,
    style,
    tierLabel: tier.label,
    stay,
    food,
    transport,
    activities: acts,
    miscellaneous,
    total,
    perPerson,
    budgetGiven: Number(budgetGiven || 0),
    variance,
    withinBudget: variance >= 0,
  }
}
