import { useSyncExternalStore } from 'react'
import { productById } from '../data'
import { backendEnabled, supabase } from './backend'
import {
  orderFlow,
  partners,
  stationStops,
  vendors,
  journeyFor,
  travelDateLabel,
  vendorFromOrder,
} from './data'
import type {
  DeliveryMode,
  Journey,
  Order,
  OrderLine,
  OrderStatus,
  Partner,
  PaymentMethod,
  PlaceOrderInput,
  TimelineEntry,
  Vendor,
} from './types'

const ORDERS_KEY = 'railchai-ops-orders-v1'
const MY_ORDERS_KEY = 'railchai-my-orders-v1'
const CHANNEL_NAME = 'railchai-ops-v1'
const MAX_MY_ORDERS = 8
const MAX_CLOUD_ORDERS = 300

const vendorById = (id: string): Vendor => vendors.find((vendor) => vendor.id === id) ?? vendors[0]
const partnerById = (id: string): Partner | undefined => partners.find((partner) => partner.id === id)

function line(productId: string, qty: number): OrderLine {
  const product = productById(productId)
  if (!product) throw new Error(`Unknown product: ${productId}`)
  return {
    productId,
    name: product.name,
    hindi: product.hindi,
    price: product.price,
    qty,
  }
}

function seedJourney(
  pnr: string,
  passenger: string,
  coach: string,
  berth: string,
  phone: string,
): Journey {
  return {
    ...journeyFor(pnr),
    pnr,
    passenger,
    coach,
    berth,
    phone,
    travelDate: travelDateLabel(),
  }
}

function buildTimeline(
  status: OrderStatus,
  createdAt: number,
  journey: Journey,
  vendor: Vendor,
  partner?: Partner,
  now = Date.now(),
): TimelineEntry[] {
  const offsets: Record<OrderStatus, number> = {
    placed: 0,
    accepted: 1,
    preparing: 3,
    ready: 7,
    picked_up: 10,
    delivered: 18,
    cancelled: 4,
  }
  const flow = status === 'cancelled' ? ['placed', 'cancelled'] : orderFlow.slice(0, orderFlow.indexOf(status) + 1)
  return (flow as OrderStatus[]).map((entry) => {
    let by = journey.passenger
    if (entry === 'accepted' || entry === 'preparing' || entry === 'ready') by = vendor.name
    if (entry === 'picked_up' || entry === 'delivered') by = partner?.name ?? 'Delivery runner'
    if (entry === 'cancelled') by = 'Control room'
    const at = Math.min(now - 1500, createdAt + offsets[entry] * 60000)
    const note =
      entry === 'ready'
        ? 'Packed and waiting at the counter.'
        : entry === 'picked_up'
          ? 'Collected from the vendor.'
          : entry === 'delivered'
            ? 'Handed over at the berth.'
            : entry === 'cancelled'
              ? 'Cancelled by the control room.'
              : undefined
    return { status: entry, at, by, note }
  })
}

type SeedInput = {
  id: string
  minutesAgo: number
  journey: Journey
  mode: 'train' | 'station'
  station?: (typeof stationStops)[number]
  vendorId: string
  status: OrderStatus
  items: OrderLine[]
  note?: string
  payment: 'upi' | 'cash'
  partnerId?: string
  otp?: string
}

function makeSeed(input: SeedInput, now: number): Order {
  const vendor = vendorById(input.vendorId)
  const partner = input.partnerId ? partnerById(input.partnerId) : undefined
  const createdAt = now - input.minutesAgo * 60000
  const timeline = buildTimeline(input.status, createdAt, input.journey, vendor, partner, now)
  return {
    id: input.id,
    pnr: input.journey.pnr,
    journey: input.journey,
    mode: input.mode,
    stationId: input.station?.id,
    stationName: input.station?.name,
    stationFull: input.station?.full,
    stationTime: input.station?.time,
    platform: input.station?.platform,
    vendorId: vendor.id,
    vendorName: vendor.name,
    partnerId: partner?.id,
    partnerName: partner?.name,
    items: input.items,
    total: input.items.reduce((sum, item) => sum + item.price * item.qty, 0),
    note: input.note ?? '',
    payment: input.payment,
    status: input.status,
    createdAt,
    updatedAt: timeline[timeline.length - 1]?.at ?? createdAt,
    otp: input.otp ?? String(1000 + Math.floor(Math.random() * 9000)),
    timeline,
  }
}

export function buildSeedOrders(): Order[] {
  const now = Date.now()
  const thane = stationStops.find((stop) => stop.id === 'thane')!
  const kalyan = stationStops.find((stop) => stop.id === 'kalyan')!
  const lonavala = stationStops.find((stop) => stop.id === 'lonavala')!
  const karjat = stationStops.find((stop) => stop.id === 'karjat')!
  const meera = seedJourney('4837261950', 'Meera Kulkarni', 'B2', '34 · Lower', '98200 42137')
  const arjun = seedJourney('7719024386', 'Arjun Patel', 'C1', '22 · Upper', '96194 20886')
  const fatima = seedJourney('2056139874', 'Fatima Shaikh', 'D1', '12 · Side lower', '99308 55274')
  const rohan = seedJourney('6604221873', 'Rohan Deshmukh', 'B1', '8 · Lower', '98675 12093')

  const seeds: SeedInput[] = [
    {
      id: 'RC-5142',
      minutesAgo: 2,
      journey: meera,
      mode: 'train',
      vendorId: 'v-pantry',
      status: 'placed',
      items: [line('masala', 2), line('vadapav', 1)],
      note: 'Kam cheeni, extra ginger please.',
      payment: 'upi',
      otp: '4821',
    },
    {
      id: 'RC-5141',
      minutesAgo: 5,
      journey: arjun,
      mode: 'station',
      station: thane,
      vendorId: 'v-thane',
      status: 'accepted',
      items: [line('kadak', 3), line('khari', 2)],
      payment: 'cash',
      otp: '7310',
    },
    {
      id: 'RC-5140',
      minutesAgo: 8,
      journey: fatima,
      mode: 'train',
      vendorId: 'v-pantry',
      status: 'preparing',
      items: [line('kulhad', 2), line('bunmaska', 1)],
      note: 'One extra malai on the kulhad, if the pot allows.',
      payment: 'upi',
      otp: '1947',
    },
    {
      id: 'RC-5139',
      minutesAgo: 12,
      journey: rohan,
      mode: 'station',
      station: kalyan,
      vendorId: 'v-kalyan',
      status: 'ready',
      items: [line('masala', 1), line('samosa', 2)],
      payment: 'cash',
      otp: '6082',
    },
    {
      id: 'RC-5138',
      minutesAgo: 16,
      journey: seedJourney('3021987645', 'Priya Nair', 'C2', '41 · Middle', '98922 44108'),
      mode: 'station',
      station: lonavala,
      vendorId: 'v-lonavala',
      status: 'picked_up',
      items: [line('kesar', 1), line('bunmaska', 2)],
      payment: 'upi',
      partnerId: 'p-joseph',
      otp: '5530',
    },
    {
      id: 'RC-5137',
      minutesAgo: 20,
      journey: seedJourney('8871203564', 'Aarav Joshi', 'B2', '36 · Upper', '97690 31827'),
      mode: 'train',
      vendorId: 'v-pantry',
      status: 'picked_up',
      items: [line('kadak', 4), line('vadapav', 2)],
      payment: 'cash',
      partnerId: 'p-ravi',
      otp: '2704',
    },
    {
      id: 'RC-5136',
      minutesAgo: 34,
      journey: seedJourney('4412908761', 'Nisha Rao', 'B1', '18 · Lower', '98333 70215'),
      mode: 'train',
      vendorId: 'v-pantry',
      status: 'delivered',
      items: [line('window-seat', 1), line('masala', 1)],
      payment: 'upi',
      partnerId: 'p-ravi',
      otp: '3391',
    },
    {
      id: 'RC-5135',
      minutesAgo: 48,
      journey: seedJourney('5567203418', 'Dev Mehta', 'D1', '7 · Side upper', '99201 66584'),
      mode: 'station',
      station: thane,
      vendorId: 'v-thane',
      status: 'delivered',
      items: [line('kaka-combo', 2)],
      payment: 'cash',
      partnerId: 'p-sana',
      otp: '8125',
    },
    {
      id: 'RC-5134',
      minutesAgo: 55,
      journey: seedJourney('9043312786', 'Kabir Khan', 'C1', '29 · Lower', '98111 90736'),
      mode: 'station',
      station: karjat,
      vendorId: 'v-karjat',
      status: 'cancelled',
      items: [line('sulaimani', 2), line('khari', 1)],
      payment: 'cash',
      otp: '4402',
    },
  ]

  return seeds
    .map((seed) => makeSeed(seed, now))
    .sort((a, b) => b.createdAt - a.createdAt)
}

/* ------------------------------------------------------------------ */
/* Cloud sync state                                                    */
/* ------------------------------------------------------------------ */

export type BackendStatus = 'local' | 'connecting' | 'online' | 'error'

export type BackendState = {
  enabled: boolean
  status: BackendStatus
  error?: string
}

let backendState: BackendState = {
  enabled: backendEnabled,
  status: backendEnabled ? 'connecting' : 'local',
}
const backendListeners = new Set<() => void>()

function setBackendState(patch: Partial<BackendState>) {
  backendState = { ...backendState, ...patch }
  backendListeners.forEach((listener) => listener())
}

function subscribeBackend(listener: () => void) {
  backendListeners.add(listener)
  return () => backendListeners.delete(listener)
}

function backendSnapshot() {
  return backendState
}

/** Realtime connection state for the crew console chips. */
export function useBackendStatus(): BackendState {
  return useSyncExternalStore(subscribeBackend, backendSnapshot, backendSnapshot)
}

/* ------------------------------------------------------------------ */
/* Supabase row mapping                                                */
/* ------------------------------------------------------------------ */

type OrderRow = {
  id: string
  pnr: string
  journey: Journey
  mode: DeliveryMode
  station_id: string | null
  station_name: string | null
  station_full: string | null
  station_time: string | null
  platform: string | null
  vendor_id: string
  vendor_name: string
  partner_id: string | null
  partner_name: string | null
  items: OrderLine[]
  total: number
  note: string
  payment: PaymentMethod
  status: OrderStatus
  created_at: number | string
  updated_at: number | string
  otp: string
  timeline: TimelineEntry[]
}

function toRow(order: Order): OrderRow {
  return {
    id: order.id,
    pnr: order.pnr,
    journey: order.journey,
    mode: order.mode,
    station_id: order.stationId ?? null,
    station_name: order.stationName ?? null,
    station_full: order.stationFull ?? null,
    station_time: order.stationTime ?? null,
    platform: order.platform ?? null,
    vendor_id: order.vendorId,
    vendor_name: order.vendorName,
    partner_id: order.partnerId ?? null,
    partner_name: order.partnerName ?? null,
    items: order.items,
    total: order.total,
    note: order.note,
    payment: order.payment,
    status: order.status,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
    otp: order.otp,
    timeline: order.timeline,
  }
}

function fromRow(row: OrderRow): Order {
  return {
    id: row.id,
    pnr: row.pnr,
    journey: row.journey,
    mode: row.mode,
    stationId: row.station_id ?? undefined,
    stationName: row.station_name ?? undefined,
    stationFull: row.station_full ?? undefined,
    stationTime: row.station_time ?? undefined,
    platform: row.platform ?? undefined,
    vendorId: row.vendor_id,
    vendorName: row.vendor_name,
    partnerId: row.partner_id ?? undefined,
    partnerName: row.partner_name ?? undefined,
    items: Array.isArray(row.items) ? row.items : [],
    total: Number(row.total) || 0,
    note: row.note ?? '',
    payment: row.payment,
    status: row.status,
    createdAt: Number(row.created_at),
    updatedAt: Number(row.updated_at),
    otp: row.otp,
    timeline: Array.isArray(row.timeline) ? row.timeline : [],
  }
}

/* ------------------------------------------------------------------ */
/* Local cache and in-memory order book                                */
/* ------------------------------------------------------------------ */

function readCache(): Order[] | null {
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY)
    if (raw === null) return null
    const parsed: unknown = JSON.parse(raw)
    if (Array.isArray(parsed)) return parsed as Order[]
  } catch {
    // Fall through to the seed manifest.
  }
  return null
}

function cacheOrders(next: Order[]) {
  try {
    const raw = JSON.stringify(next)
    if (window.localStorage.getItem(ORDERS_KEY) !== raw) {
      window.localStorage.setItem(ORDERS_KEY, raw)
    }
  } catch {
    // Keep the in-memory copy usable.
  }
}

const cachedOrders = typeof window !== 'undefined' ? readCache() : null
let orders: Order[] = cachedOrders ?? (backendEnabled ? [] : buildSeedOrders())

if (typeof window !== 'undefined' && cachedOrders === null && !backendEnabled) {
  cacheOrders(orders)
}

const listeners = new Set<() => void>()
let broadcastChannel: BroadcastChannel | null = null

function notify() {
  listeners.forEach((listener) => listener())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getSnapshot() {
  return orders
}

export function useOrders(): Order[] {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
}

export function getOrders(): Order[] {
  return orders
}

function loadLocalSeeds() {
  const seeds = buildSeedOrders()
  orders = seeds
  cacheOrders(seeds)
  notify()
}

/* ------------------------------------------------------------------ */
/* Supabase reads, realtime refresh and writes                         */
/* ------------------------------------------------------------------ */

let backendStarted = false
let refreshTimer: number | null = null
let refreshSeq = 0
let suppressRefreshUntil = 0
const writeQueues = new Map<string, Promise<void>>()

function scheduleRefresh(delay = 140) {
  if (!supabase || typeof window === 'undefined') return
  const wait = Math.max(delay, suppressRefreshUntil - Date.now() + 50)
  if (refreshTimer !== null) window.clearTimeout(refreshTimer)
  refreshTimer = window.setTimeout(() => {
    refreshTimer = null
    void refreshOrders()
  }, Math.max(0, wait))
}

async function refreshOrders(seedIfEmpty = false) {
  if (!supabase) return
  const seq = ++refreshSeq
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(MAX_CLOUD_ORDERS)

  if (seq !== refreshSeq) return
  if (error) {
    setBackendState({ status: 'error', error: error.message })
    if (orders.length === 0) loadLocalSeeds()
    return
  }

  let next = ((data ?? []) as OrderRow[]).map(fromRow)

  if (next.length === 0 && seedIfEmpty) {
    const seeds = buildSeedOrders()
    const { error: seedError } = await supabase
      .from('orders')
      .upsert(seeds.map(toRow), { onConflict: 'id' })
    if (seq !== refreshSeq) return
    if (seedError) {
      setBackendState({ status: 'error', error: seedError.message })
      if (orders.length === 0) loadLocalSeeds()
      return
    }
    next = seeds
  }

  orders = next.sort((a, b) => b.createdAt - a.createdAt)
  cacheOrders(orders)
  setBackendState({ status: 'online', error: undefined })
  notify()
}

function queueUpsert(order: Order) {
  if (!supabase) return
  const previous = writeQueues.get(order.id) ?? Promise.resolve()
  const next = previous
    .then(async () => {
      const { error } = await supabase.from('orders').upsert(toRow(order), { onConflict: 'id' })
      if (error) throw new Error(error.message)
      setBackendState({ status: 'online', error: undefined })
    })
    .catch((error: unknown) => {
      setBackendState({
        status: 'error',
        error: error instanceof Error ? error.message : 'Cloud write failed.',
      })
    })

  writeQueues.set(order.id, next)
  void next.finally(() => {
    if (writeQueues.get(order.id) === next) writeQueues.delete(order.id)
  })
}

async function waitForPendingWrites() {
  // Let optimistic upserts settle before deleting, otherwise a slow write can
  // land after the reset and resurrect an old order.
  for (let attempt = 0; attempt < 10 && writeQueues.size > 0; attempt += 1) {
    await Promise.allSettled([...writeQueues.values()])
    await new Promise((resolve) => window.setTimeout(resolve, 60))
  }
}

function queueReset(seeds: Order[]) {
  if (!supabase) return
  suppressRefreshUntil = Date.now() + 4200
  void (async () => {
    await waitForPendingWrites()
    const { error: deleteError } = await supabase.from('orders').delete().neq('id', '')
    if (deleteError) throw new Error(deleteError.message)
    const { error: insertError } = await supabase.from('orders').insert(seeds.map(toRow))
    if (insertError) throw new Error(insertError.message)

    // Catch a late write from another tab that started before the reset.
    await new Promise((resolve) => window.setTimeout(resolve, 1800))
    const keep = seeds.map((seed) => seed.id)
    const { error: cleanupError } = await supabase
      .from('orders')
      .delete()
      .not('id', 'in', `(${keep.join(',')})`)
    if (cleanupError) throw new Error(cleanupError.message)

    suppressRefreshUntil = 0
    setBackendState({ status: 'online', error: undefined })
    scheduleRefresh(180)
  })().catch((error: unknown) => {
    suppressRefreshUntil = 0
    setBackendState({
      status: 'error',
      error: error instanceof Error ? error.message : 'Cloud reset failed.',
    })
    scheduleRefresh(180)
  })
}

function startBackend() {
  if (!supabase || backendStarted || typeof window === 'undefined') return
  backendStarted = true
  void refreshOrders(true)

  supabase
    .channel('railchai-orders')
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'orders' },
      () => scheduleRefresh(),
    )
    .subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        setBackendState({ status: 'online', error: undefined })
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        setBackendState({
          status: 'error',
          error: 'Realtime sync is retrying. New orders still write to Supabase.',
        })
      }
    })

  window.addEventListener('online', () => scheduleRefresh(40))
  window.addEventListener('focus', () => scheduleRefresh(80))
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleRefresh(80)
  })
}

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

type PersistChange = { upsert?: Order; replaceAll?: boolean }

function persist(next: Order[], change?: PersistChange) {
  orders = next
  cacheOrders(next)
  try {
    broadcastChannel?.postMessage({ type: 'orders-changed' })
  } catch {
    // BroadcastChannel is a bonus, not a requirement.
  }
  notify()

  if (!backendEnabled) return
  if (change?.replaceAll) queueReset(next)
  else if (change?.upsert) queueUpsert(change.upsert)
}

function pullFromStorage() {
  if (backendEnabled) {
    scheduleRefresh(40)
    return
  }
  const cached = readCache()
  orders = cached ?? buildSeedOrders()
  notify()
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === ORDERS_KEY) pullFromStorage()
  })
  try {
    broadcastChannel = new BroadcastChannel(CHANNEL_NAME)
    broadcastChannel.onmessage = () => pullFromStorage()
  } catch {
    broadcastChannel = null
  }
}

startBackend()

/* ------------------------------------------------------------------ */
/* Mutations                                                           */
/* ------------------------------------------------------------------ */

function nextOrderId(): string {
  let id = `RC-${6000 + Math.floor(Math.random() * 4000)}`
  while (orders.some((order) => order.id === id)) {
    id = `RC-${6000 + Math.floor(Math.random() * 4000)}`
  }
  return id
}

export function placeOrder(input: PlaceOrderInput): Order {
  const now = Date.now()
  const items: OrderLine[] = input.items.map((item) => ({
    productId: item.productId,
    name: item.name,
    hindi: item.hindi,
    price: item.price,
    qty: item.qty,
  }))
  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)
  const order: Order = {
    id: nextOrderId(),
    pnr: input.journey.pnr,
    journey: {
      ...input.journey,
      coach: input.journey.coach,
      berth: input.journey.berth,
      passenger: input.name || input.journey.passenger,
      phone: input.phone || input.journey.phone,
    },
    mode: input.mode,
    stationId: input.station?.id,
    stationName: input.station?.name,
    stationFull: input.station?.full,
    stationTime: input.station?.time,
    platform: input.station?.platform,
    vendorId: input.vendor.id,
    vendorName: input.vendor.name,
    items,
    total,
    note: input.note.trim(),
    payment: input.payment,
    status: 'placed',
    createdAt: now,
    updatedAt: now,
    otp: String(1000 + Math.floor(Math.random() * 9000)),
    timeline: [{ status: 'placed', at: now, by: input.name || input.journey.passenger }],
  }
  persist([order, ...orders], { upsert: order })
  return order
}

const vendorTransitions: Partial<Record<OrderStatus, OrderStatus>> = {
  placed: 'accepted',
  accepted: 'preparing',
  preparing: 'ready',
}

export function vendorAdvance(orderId: string, by: string): Order | null {
  const order = orders.find((entry) => entry.id === orderId)
  if (!order) return null
  const next = vendorTransitions[order.status]
  if (!next) return null
  const at = Date.now()
  const note =
    next === 'ready'
      ? 'Packed and waiting for a runner.'
      : next === 'preparing'
        ? 'Kettle on, order in the queue.'
        : 'Order accepted by the vendor.'
  const updated: Order = {
    ...order,
    status: next,
    updatedAt: at,
    timeline: [...order.timeline, { status: next, at, by, note }],
  }
  persist(orders.map((entry) => (entry.id === orderId ? updated : entry)), { upsert: updated })
  return updated
}

export function acceptAsPartner(orderId: string, partner: Partner): Order | null {
  const order = orders.find((entry) => entry.id === orderId)
  if (!order || order.status !== 'ready') return null
  const at = Date.now()
  const updated: Order = {
    ...order,
    status: 'picked_up',
    partnerId: partner.id,
    partnerName: partner.name,
    updatedAt: at,
    timeline: [
      ...order.timeline,
      {
        status: 'picked_up',
        at,
        by: partner.name,
        note:
          order.mode === 'train'
            ? 'Picked up from the pantry car.'
            : `Picked up from ${order.stationName ?? 'the platform stall'}.`,
      },
    ],
  }
  persist(orders.map((entry) => (entry.id === orderId ? updated : entry)), { upsert: updated })
  return updated
}

export function completeDelivery(orderId: string, partnerId: string, otp: string): { ok: boolean; reason?: string } {
  const order = orders.find((entry) => entry.id === orderId)
  if (!order) return { ok: false, reason: 'Order not found.' }
  if (order.status !== 'picked_up') return { ok: false, reason: 'This order is not on a run yet.' }
  if (order.partnerId !== partnerId) return { ok: false, reason: 'This run belongs to another partner.' }
  if (otp.trim() !== order.otp) return { ok: false, reason: 'That OTP does not match the passenger.' }
  const at = Date.now()
  const updated: Order = {
    ...order,
    status: 'delivered',
    updatedAt: at,
    timeline: [
      ...order.timeline,
      { status: 'delivered', at, by: partnerById(partnerId)?.name ?? 'Runner', note: 'Handed over, OTP verified.' },
    ],
  }
  persist(orders.map((entry) => (entry.id === orderId ? updated : entry)), { upsert: updated })
  return { ok: true }
}

export function cancelOrder(orderId: string, by = 'Control room'): void {
  const order = orders.find((entry) => entry.id === orderId)
  if (!order || order.status === 'delivered' || order.status === 'cancelled') return
  const at = Date.now()
  const updated: Order = {
    ...order,
    status: 'cancelled',
    updatedAt: at,
    timeline: [...order.timeline, { status: 'cancelled', at, by, note: 'Refund raised to the passenger.' }],
  }
  persist(orders.map((entry) => (entry.id === orderId ? updated : entry)), { upsert: updated })
}

export function resetDemoOrders(): void {
  persist(buildSeedOrders(), { replaceAll: true })
}

/* ------------------------------------------------------------------ */
/* Passenger shortcuts                                                 */
/* ------------------------------------------------------------------ */

export function readMyOrderIds(): string[] {
  try {
    const raw = window.localStorage.getItem(MY_ORDERS_KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter((id): id is string => typeof id === 'string').slice(0, MAX_MY_ORDERS)
  } catch {
    return []
  }
}

export function rememberMyOrder(id: string): void {
  const next = [id, ...readMyOrderIds().filter((entry) => entry !== id)].slice(0, MAX_MY_ORDERS)
  try {
    window.localStorage.setItem(MY_ORDERS_KEY, JSON.stringify(next))
  } catch {
    // The live order still works even if the "my orders" shortcut cannot persist.
  }
}

export function vendorForOrder(order: Order): Vendor {
  return vendorFromOrder(order)
}
