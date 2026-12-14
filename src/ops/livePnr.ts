import type { Journey, StationStop } from './types'

/**
 * Live PNR + schedule lookup.
 *
 * ConfirmTkt's public web endpoints are used because they need no API key and
 * send `Access-Control-Allow-Origin: *`. They are undocumented and can change;
 * callers should always have the fictional demo manifest ready as a fallback.
 */
const PNR_ENDPOINT = 'https://cttrainsapi.confirmtkt.com/api/v2/ctpro/mweb'
const SCHEDULE_ENDPOINT = 'https://api.confirmtkt.com/api/trains/schedulewithintermediatestn'
const REQUEST_TIMEOUT_MS = 14000

export class LivePnrError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'LivePnrError'
  }
}

type PnrPassenger = {
  number?: number
  coach?: string | null
  berth?: number | string | null
  bookingStatus?: string | null
  currentStatus?: string | null
  currentStatusNew?: string | null
  currentCoachId?: string | null
  currentBerthNo?: string | null
  currentBerthCode?: string | null
  bookingBerthCode?: string | null
}

type PnrPayload = {
  pnr?: string | null
  trainNo?: string | number | null
  trainName?: string | null
  doj?: string | null
  sourceDoj?: string | null
  destinationDoj?: string | null
  from?: string | null
  to?: string | null
  boardingPoint?: string | null
  boardingStationName?: string | null
  sourceName?: string | null
  destinationName?: string | null
  reservationUptoName?: string | null
  departureTime?: string | null
  arrivalTime?: string | null
  class?: string | null
  quota?: string | null
  expectedPlatformNo?: string | null
  passengerStatus?: PnrPassenger[] | null
  error?: string | null
}

type PnrApiResponse = {
  data?: {
    pnrResponse?: PnrPayload | null
  }
}

type RawScheduleStop = {
  StationName?: string
  StationCode?: string
  ArrivalTime?: string
  DepartureTime?: string
  HaltMinutes?: string
  Day?: number
  Distance?: string | number
  ExpectedPlatformNo?: string
  StopNumber?: number
  intermediateStations?: RawScheduleStop[]
}

type FlatStop = RawScheduleStop & { main: boolean; distance: number }

const BERTH_LABELS: Record<string, string> = {
  LB: 'Lower',
  UB: 'Upper',
  MB: 'Middle',
  SL: 'Side lower',
  SU: 'Side upper',
  WS: 'Window side',
}

function cleanStatus(value?: string | null): string {
  return (value ?? '').replace(/\s+/g, ' ').trim()
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .split(/\s+/)
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(' ')
}

function shortStationName(value: string): string {
  const cleaned = value
    .replace(/\s+(Jn|Junction|Cantt?|Nr)\.?$/i, '')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned || value
}

function parseIndianDate(value?: string | null): Date | null {
  const match = /^(\d{2})-(\d{2})-(\d{4})$/.exec((value ?? '').trim())
  if (!match) return null
  return new Date(Date.UTC(Number(match[3]), Number(match[2]) - 1, Number(match[1])))
}

function travelDateLabel(value?: string | null): string {
  const date = parseIndianDate(value)
  if (!date) {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(new Date())
  }
  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
}

function dayDifference(from?: string | null, to?: string | null): number {
  const start = parseIndianDate(from)
  const end = parseIndianDate(to)
  if (!start || !end) return 0
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000))
}

function stationSlug(value: string, fallback = 'stop'): string {
  const slug = value.toLowerCase().replace(/[^a-z0-9]/g, '')
  return slug || fallback
}

function makeStop(
  details: {
    code: string
    full: string
    time: string
    platform: string
    day?: number
    halt?: string
  },
  index: number,
): StationStop {
  const short = shortStationName(details.full)
  const slug = stationSlug(details.code || details.full, `stop-${index + 1}`)
  const platform = details.platform.trim() || '—'
  return {
    id: `live-${slug}`,
    code: details.code || undefined,
    name: short,
    full: details.full,
    time: details.time.trim() || '—',
    platform,
    vendorId: `v-live-${slug}`,
    vendorName: `${short} · ${platform === '—' ? 'Station stall' : `PF ${platform}`}`,
    note:
      details.halt && details.halt.trim()
        ? `Live halt · ${details.halt.trim()} · day ${details.day ?? 1}`
        : `Live stop · day ${details.day ?? 1}`,
    day: details.day,
    halt: details.halt,
  }
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
  try {
    const response = await fetch(url, {
      ...init,
      signal: controller.signal,
      credentials: 'omit',
    })
    if (!response.ok) {
      throw new LivePnrError(`Live service returned HTTP ${response.status}.`)
    }
    return (await response.json()) as T
  } catch (error) {
    if (error instanceof LivePnrError) throw error
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new LivePnrError('The live PNR service timed out.')
    }
    throw new LivePnrError('The live PNR service could not be reached.')
  } finally {
    window.clearTimeout(timer)
  }
}

async function fetchPnr(pnr: string): Promise<PnrPayload> {
  const url = `${PNR_ENDPOINT}/${encodeURIComponent(pnr)}?querysource=ct-web&locale=en&getHighChanceText=true&livePnr=false`
  const response = await requestJson<PnrApiResponse>(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: 'ct-web!2$',
      clientid: 'ct-web',
    },
    body: JSON.stringify({ proPlanName: 'CP1', emailId: '', tempToken: '' }),
  })
  const payload = response.data?.pnrResponse
  if (!payload) throw new LivePnrError('The live service did not return ticket details.')
  if (payload.error || !payload.pnr || !payload.trainNo) {
    const raw = cleanStatus(payload.error)
    if (/flushed|not yet generated/i.test(raw)) {
      throw new LivePnrError('That PNR has been flushed or its chart is not generated yet.')
    }
    if (/invalid/i.test(raw)) throw new LivePnrError('That PNR is not valid on the live service.')
    throw new LivePnrError(raw || 'That PNR could not be read live.')
  }
  return payload
}

async function fetchSchedule(trainNo: string, date?: string | null): Promise<RawScheduleStop[] | null> {
  const isoDate = (() => {
    const parsed = parseIndianDate(date)
    if (!parsed) return new Date().toISOString().slice(0, 10)
    return parsed.toISOString().slice(0, 10)
  })()
  try {
    const response = await requestJson<{ Schedule?: RawScheduleStop[] | null }>(
      `${SCHEDULE_ENDPOINT}?date=${isoDate}&trainNo=${encodeURIComponent(trainNo)}&locale=en`,
    )
    return Array.isArray(response.Schedule) ? response.Schedule : null
  } catch {
    // A live PNR with no schedule is still useful: keep the train and endpoints.
    return null
  }
}

function flattenSchedule(schedule: RawScheduleStop[]): FlatStop[] {
  const list: FlatStop[] = []
  for (const main of schedule) {
    list.push({ ...main, main: true, distance: Number(main.Distance ?? 0) })
    for (const intermediate of main.intermediateStations ?? []) {
      list.push({
        ...intermediate,
        main: false,
        distance: Number(intermediate.Distance ?? 0),
      })
    }
  }
  list.sort((a, b) => a.distance - b.distance)

  const seen = new Set<string>()
  return list.filter((stop) => {
    const code = (stop.StationCode ?? '').trim().toUpperCase()
    if (!code || seen.has(code)) return false
    seen.add(code)
    return true
  })
}

function buildStops(payload: PnrPayload, schedule: RawScheduleStop[] | null): StationStop[] {
  const fromCode = (payload.boardingPoint || payload.from || '').trim().toUpperCase()
  const toCode = (payload.to || '').trim().toUpperCase()
  const fromName =
    cleanStatus(payload.boardingStationName) ||
    cleanStatus(payload.sourceName) ||
    fromCode ||
    'Boarding station'
  const toName =
    cleanStatus(payload.reservationUptoName) ||
    cleanStatus(payload.destinationName) ||
    toCode ||
    'Destination'
  const fromTime = cleanStatus(payload.departureTime) || '—'
  const fromPlatform = cleanStatus(payload.expectedPlatformNo)
  const toTime = cleanStatus(payload.arrivalTime) || '—'

  if (!schedule || !fromCode || !toCode) {
    return [
      makeStop({ code: fromCode, full: fromName, time: fromTime, platform: fromPlatform, day: 1 }, 0),
      makeStop({ code: toCode, full: toName, time: toTime, platform: '', day: 1 }, 1),
    ]
  }

  const flat = flattenSchedule(schedule)
  const fromIndex = flat.findIndex((stop) => (stop.StationCode ?? '').toUpperCase() === fromCode)
  const toIndex = flat.findIndex((stop) => (stop.StationCode ?? '').toUpperCase() === toCode)

  if (fromIndex < 0 || toIndex < 0 || toIndex < fromIndex) {
    return [
      makeStop({ code: fromCode, full: fromName, time: fromTime, platform: fromPlatform, day: 1 }, 0),
      makeStop({ code: toCode, full: toName, time: toTime, platform: '', day: 1 }, 1),
    ]
  }

  const segment = flat.slice(fromIndex, toIndex + 1)
  const handoverStops = segment.filter((stop) => {
    const code = (stop.StationCode ?? '').toUpperCase()
    return stop.main || code === fromCode || code === toCode
  })
  if (handoverStops.length === 0) {
    return [
      makeStop({ code: fromCode, full: fromName, time: fromTime, platform: fromPlatform, day: 1 }, 0),
      makeStop({ code: toCode, full: toName, time: toTime, platform: '', day: 1 }, 1),
    ]
  }
  return handoverStops.map((stop, index) =>
    makeStop(
      {
        code: (stop.StationCode ?? '').trim().toUpperCase(),
        full: cleanStatus(stop.StationName) || (index === 0 ? fromName : toName),
        time: cleanStatus(stop.ArrivalTime) || cleanStatus(stop.DepartureTime) || fromTime,
        platform: cleanStatus(stop.ExpectedPlatformNo) || (index === 0 ? fromPlatform : ''),
        day: stop.Day,
        halt: stop.HaltMinutes,
      },
      index,
    ),
  )
}

/**
 * Looks up a real PNR and maps it to the app's Journey shape. Throws a
 * `LivePnrError` when the PNR is invalid/flushed or the service is unreachable.
 */
export async function lookupLiveJourney(pnr: string): Promise<Journey> {
  const payload = await fetchPnr(pnr)
  const trainNo = String(payload.trainNo)
  const schedule = await fetchSchedule(trainNo, payload.sourceDoj || payload.doj)
  const stops = buildStops(payload, schedule)

  const first = payload.passengerStatus?.[0]
  const currentStatus = cleanStatus(first?.currentStatus)
  const bookingStatus = cleanStatus(first?.bookingStatus)
  const currentStatusNew = cleanStatus(first?.currentStatusNew)
  const coach = cleanStatus(first?.currentCoachId) || cleanStatus(first?.coach)
  const berthNo =
    cleanStatus(first?.currentBerthNo) ||
    (first?.berth !== null && first?.berth !== undefined ? String(first.berth) : '')
  const seatPending =
    !coach ||
    !berthNo ||
    /WL|RAC|W\/L|WAIT/i.test(currentStatus) ||
    /WL|RAC/i.test(currentStatusNew)

  const seatStatus = currentStatus || bookingStatus || 'Seat not assigned yet'
  const berthLabel = BERTH_LABELS[cleanStatus(first?.currentBerthCode || first?.bookingBerthCode)] ?? ''
  const berth = seatPending ? '' : `${berthNo}${berthLabel ? ` · ${berthLabel}` : ''}`

  const fromName =
    cleanStatus(payload.boardingStationName) ||
    stops[0]?.full ||
    cleanStatus(payload.sourceName) ||
    cleanStatus(payload.from) ||
    'Boarding station'
  const toName =
    cleanStatus(payload.reservationUptoName) ||
    stops[stops.length - 1]?.full ||
    cleanStatus(payload.destinationName) ||
    cleanStatus(payload.to) ||
    'Destination'

  const dayOffset = dayDifference(payload.sourceDoj || payload.doj, payload.destinationDoj)
  const arrivalTime = cleanStatus(payload.arrivalTime)
  const arrival = arrivalTime
    ? `${arrivalTime}${dayOffset > 0 ? ` +${dayOffset}` : ''}`
    : stops[stops.length - 1]?.time || '—'

  return {
    pnr: cleanStatus(payload.pnr) || pnr,
    trainNo,
    trainName: titleCase(cleanStatus(payload.trainName) || `Train ${trainNo}`),
    from: fromName,
    to: toName,
    departure: cleanStatus(payload.departureTime) || stops[0]?.time || '—',
    arrival,
    travelDate: travelDateLabel(payload.doj),
    coach,
    berth,
    passenger: '',
    phone: '',
    isDemo: false,
    source: 'live',
    travelClass: cleanStatus(payload.class) || undefined,
    quota: cleanStatus(payload.quota) || undefined,
    seatPending,
    seatStatus: seatPending ? seatStatus : undefined,
    stops,
    liveNote:
      stops.length > 2
        ? `${stops.length} stops between ${fromName} and ${toName} from the live schedule.`
        : 'Train details are live; the stop list is limited for this leg.',
  }
}
