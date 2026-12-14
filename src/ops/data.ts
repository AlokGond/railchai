import type {
  Journey,
  OpsRole,
  Order,
  OrderStatus,
  Partner,
  StationStop,
  Vendor,
} from './types'

export const TRAIN_NO = '0512'
export const TRAIN_NAME = 'Sahyadri Chai Express'
export const ROUTE_LABEL = 'Mumbai CSMT → Pune Junction'

export const stationStops: StationStop[] = [
  {
    id: 'dadar',
    name: 'Dadar',
    full: 'Dadar Central',
    time: '05:54',
    platform: '04',
    vendorId: 'v-dadar',
    vendorName: 'Dadar Central · Stall 4',
    note: 'The vada pav window opens before the ticket counter.',
  },
  {
    id: 'thane',
    name: 'Thane',
    full: 'Thane Junction',
    time: '06:12',
    platform: '02',
    vendorId: 'v-thane',
    vendorName: 'Thane Jn · Stall 2',
    note: 'Masala chai for the office crowd. Extra ginger for the soul.',
  },
  {
    id: 'kalyan',
    name: 'Kalyan',
    full: 'Kalyan Junction',
    time: '06:34',
    platform: '05',
    vendorId: 'v-kalyan',
    vendorName: 'Kalyan Jn · Stall 5',
    note: 'Khari stock-up point. This junction takes chai-dunking seriously.',
  },
  {
    id: 'karjat',
    name: 'Karjat',
    full: 'Karjat Junction',
    time: '07:16',
    platform: '01',
    vendorId: 'v-karjat',
    vendorName: 'Karjat Jn · Kiosk 1',
    note: 'Switch to kadak. The Sahyadri ghats demand it.',
  },
  {
    id: 'lonavala',
    name: 'Lonavala',
    full: 'Lonavala',
    time: '08:04',
    platform: '03',
    vendorId: 'v-lonavala',
    vendorName: 'Lonavala · Fudge & Chai',
    note: 'One kulhad for the valley. The mist does the rest.',
  },
]

export const vendors: Vendor[] = [
  {
    id: 'v-pantry',
    name: 'Pantry Car 7',
    short: 'Pantry',
    type: 'pantry',
    initials: 'PC',
    online: true,
  },
  ...stationStops.map<Vendor>((stop) => ({
    id: stop.vendorId,
    name: stop.vendorName,
    short: stop.name,
    type: 'station',
    stationId: stop.id,
    stationName: stop.full,
    platform: stop.platform,
    initials: stop.name.slice(0, 2).toUpperCase(),
    online: true,
  })),
]

export const pantryVendor = vendors[0]

export const partners: Partner[] = [
  {
    id: 'p-ravi',
    name: 'Ravi Yadav',
    zone: 'Onboard · coaches C–B',
    initials: 'RY',
    online: true,
    phone: '98204 11882',
  },
  {
    id: 'p-sana',
    name: 'Sana Shaikh',
    zone: 'Dadar–Thane platforms',
    initials: 'SS',
    online: true,
    phone: '96194 55210',
  },
  {
    id: 'p-imran',
    name: 'Imran Qureshi',
    zone: 'Kalyan–Karjat',
    initials: 'IQ',
    online: true,
    phone: '99308 74192',
  },
  {
    id: 'p-joseph',
    name: "Joseph D'Souza",
    zone: 'Lonavala & ghat section',
    initials: 'JD',
    online: true,
    phone: '98921 63340',
  },
]

export const statusMeta: Record<
  OrderStatus,
  { label: string; short: string; tone: 'new' | 'work' | 'flame' | 'ready' | 'out' | 'done' | 'cancel' }
> = {
  placed: { label: 'New order', short: 'New', tone: 'new' },
  accepted: { label: 'Accepted', short: 'Accepted', tone: 'work' },
  preparing: { label: 'In the kettle', short: 'Brewing', tone: 'flame' },
  ready: { label: 'Ready for pickup', short: 'Ready', tone: 'ready' },
  picked_up: { label: 'Out for delivery', short: 'On the run', tone: 'out' },
  delivered: { label: 'Delivered', short: 'Delivered', tone: 'done' },
  cancelled: { label: 'Cancelled', short: 'Cancelled', tone: 'cancel' },
}

export const orderFlow: OrderStatus[] = [
  'placed',
  'accepted',
  'preparing',
  'ready',
  'picked_up',
  'delivered',
]

export function travelDateLabel(date = new Date()): string {
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(date)
}

function demoJourney(
  pnr: string,
  passenger: string,
  coach: string,
  berth: string,
  phone: string,
  isDemo = true,
): Journey {
  return {
    pnr,
    trainNo: TRAIN_NO,
    trainName: TRAIN_NAME,
    from: 'Mumbai CSMT',
    to: 'Pune Junction',
    departure: '05:40',
    arrival: '09:05',
    travelDate: travelDateLabel(),
    coach,
    berth,
    passenger,
    phone,
    isDemo,
    source: isDemo ? 'demo' : 'fallback',
    stops: stationStops,
  }
}

export const demoJourneys: Journey[] = [
  demoJourney('4837261950', 'Meera Kulkarni', 'B2', '34 · Lower', '98200 42137'),
  demoJourney('7719024386', 'Arjun Patel', 'C1', '22 · Upper', '96194 20886'),
  demoJourney('2056139874', 'Fatima Shaikh', 'D1', '12 · Side lower', '99308 55274'),
  demoJourney('6604221873', 'Rohan Deshmukh', 'B1', '8 · Lower', '98675 12093'),
]

export const demoPnrList = demoJourneys.map((journey) => ({
  pnr: journey.pnr,
  name: journey.passenger,
  seat: `${journey.coach} · ${journey.berth.split(' · ')[0]}`,
}))

export function findDemoJourney(pnr: string): Journey | null {
  const known = demoJourneys.find((journey) => journey.pnr === pnr)
  return known ? { ...known, stops: [...stationStops] } : null
}

/** Stops for this journey, with the demo route as a safe fallback for old orders. */
export function journeyStops(journey: Journey): StationStop[] {
  return journey.stops && journey.stops.length > 0 ? journey.stops : stationStops
}

/** Coach + berth, or the live waitlist/RAC status when no berth is assigned yet. */
export function journeySeat(journey: Journey): string {
  if (journey.seatPending) return journey.seatStatus || 'Seat not assigned yet'
  return `${journey.coach} · ${journey.berth}`
}

/** Just the berth number, or the live seat status while the chart is pending. */
export function journeyBerth(journey: Journey): string {
  if (journey.seatPending) return journey.seatStatus || 'Awaiting seat'
  return journey.berth.split(' · ')[0]
}

/** Coach label that still makes sense for a waitlisted or RAC ticket. */
export function journeyCoach(journey: Journey): string {
  if (journey.seatPending) return 'WL'
  return journey.coach
}

export function journeySourceLabel(journey: Journey): string {
  if (journey.source === 'live') return 'Live PNR · ConfirmTkt'
  if (journey.source === 'demo') return 'Demo manifest · fictional PNR'
  return 'Demo manifest · live lookup unavailable'
}

/** Pantry car name for UI copy; live trains carry their own pantry. */
export function pantryName(journey: Journey): string {
  return journey.source === 'live' ? 'Pantry car' : pantryVendor.name
}

/** Base vendors plus any live platform vendors referenced by orders. */
export function vendorsForOrders(orders: Order[]): Vendor[] {
  const seen = new Set(vendors.map((vendor) => vendor.id))
  const extra: Vendor[] = []
  for (const order of orders) {
    if (seen.has(order.vendorId)) continue
    seen.add(order.vendorId)
    const name = order.stationName ?? order.vendorName
    extra.push({
      id: order.vendorId,
      name: order.vendorName,
      short: name,
      type: order.mode === 'train' ? 'pantry' : 'station',
      stationId: order.stationId,
      stationName: order.stationFull ?? order.stationName,
      platform: order.platform,
      initials: name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'RC',
      online: true,
    })
  }
  return [...vendors, ...extra]
}

/** Synthesises a vendor for a live station order whose stop is not in the base list. */
export function vendorFromOrder(order: Order): Vendor {
  const base = vendors.find((vendor) => vendor.id === order.vendorId)
  if (base) return base
  const name = order.stationName ?? order.vendorName
  return {
    id: order.vendorId,
    name: order.vendorName,
    short: name,
    type: order.mode === 'train' ? 'pantry' : 'station',
    stationId: order.stationId,
    stationName: order.stationFull ?? order.stationName,
    platform: order.platform,
    initials: name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'RC',
    online: true,
  }
}

const seats = [
  { coach: 'B2', berth: '34 · Lower' },
  { coach: 'C1', berth: '22 · Upper' },
  { coach: 'D1', berth: '12 · Side lower' },
  { coach: 'B1', berth: '8 · Lower' },
  { coach: 'C2', berth: '41 · Middle' },
]

/**
 * Looks up a PNR. The four listed demo PNRs return a named passenger. Any other
 * ten-digit number gets a seat from the demo manifest so the flow never dead-ends.
 */
export function lookupJourney(pnr: string): Journey | null {
  const clean = pnr.replace(/\D/g, '')
  if (clean.length !== 10) return null
  const known = findDemoJourney(clean)
  if (known) return known

  const seed = Number(clean.slice(-4))
  const seat = seats[seed % seats.length]
  return demoJourney(clean, 'RailChai passenger', seat.coach, seat.berth, '98000 00000', false)
}

export function journeyFor(pnr: string): Journey {
  return (
    findDemoJourney(pnr) ??
    demoJourney(pnr, 'RailChai passenger', 'B2', '34 · Lower', '98000 00000', false)
  )
}

export const vendorForStation = (stationId: string): Vendor => {
  const stop = stationStops.find((item) => item.id === stationId)
  return vendors.find((vendor) => vendor.id === stop?.vendorId) ?? pantryVendor
}

/** Vendor for any stop, including live platform stops that are not in the demo list. */
export function vendorForStop(stop: StationStop): Vendor {
  const known = vendors.find((vendor) => vendor.id === stop.vendorId)
  if (known) return known
  return {
    id: stop.vendorId,
    name: stop.vendorName,
    short: stop.name,
    type: 'station',
    stationId: stop.id,
    stationName: stop.full,
    platform: stop.platform,
    initials: stop.name.replace(/[^A-Za-z]/g, '').slice(0, 2).toUpperCase() || 'RC',
    online: true,
  }
}

export const roleMeta: Record<OpsRole, { label: string; kicker: string }> = {
  admin: { label: 'Admin console', kicker: 'Control room' },
  vendor: { label: 'Vendor board', kicker: 'Pantry & platform stalls' },
  delivery: { label: 'Delivery runs', kicker: 'Runners on shift' },
}
