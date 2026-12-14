export type OpsRole = 'admin' | 'vendor' | 'delivery'

export type DeliveryMode = 'train' | 'station'

/** Where a journey record came from. */
export type JourneySource = 'demo' | 'live' | 'fallback'

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'delivered'
  | 'cancelled'

export type PaymentMethod = 'upi' | 'cash'

export interface Journey {
  pnr: string
  trainNo: string
  trainName: string
  from: string
  to: string
  departure: string
  arrival: string
  travelDate: string
  coach: string
  berth: string
  passenger: string
  phone: string
  isDemo: boolean
  /** Demo, live PNR, or demo fallback after a live lookup failure. */
  source?: JourneySource
  /** Live travel class, e.g. SL / 3A. */
  travelClass?: string
  /** Live quota, e.g. GN. */
  quota?: string
  /** True when the live PNR has no coach/berth yet (WL, RAC, chart not prepared). */
  seatPending?: boolean
  /** Live status line such as GNWL 38 or RAC 12. */
  seatStatus?: string
  /** Stops that belong to this journey. Falls back to the demo stops when absent. */
  stops?: StationStop[]
  /** Human-readable note about the lookup source or fallback reason. */
  liveNote?: string
}

export interface OrderLine {
  productId: string
  name: string
  hindi?: string
  price: number
  qty: number
}

export interface TimelineEntry {
  status: OrderStatus
  at: number
  by: string
  note?: string
}

export interface Order {
  id: string
  pnr: string
  journey: Journey
  mode: DeliveryMode
  stationId?: string
  stationName?: string
  stationFull?: string
  stationTime?: string
  platform?: string
  vendorId: string
  vendorName: string
  partnerId?: string
  partnerName?: string
  items: OrderLine[]
  total: number
  note: string
  payment: PaymentMethod
  status: OrderStatus
  createdAt: number
  updatedAt: number
  otp: string
  timeline: TimelineEntry[]
}

export interface Vendor {
  id: string
  name: string
  short: string
  type: 'pantry' | 'station'
  stationId?: string
  stationName?: string
  platform?: string
  initials: string
  online: boolean
}

export interface Partner {
  id: string
  name: string
  zone: string
  initials: string
  online: boolean
  phone: string
}

export interface StationStop {
  id: string
  name: string
  full: string
  time: string
  platform: string
  vendorId: string
  vendorName: string
  note: string
  /** Live station code, e.g. SIR. */
  code?: string
  /** Day of the run, 1-based. */
  day?: number
  /** Live halt text, e.g. 2m. */
  halt?: string
}

export interface PlaceOrderInput {
  journey: Journey
  mode: DeliveryMode
  station?: StationStop
  vendor: Vendor
  items: { name: string; hindi?: string; price: number; productId: string; qty: number }[]
  note: string
  payment: PaymentMethod
  name: string
  phone: string
}
