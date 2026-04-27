const GRID_LEFT = 120
const GRID_RIGHT = 720
const GRID_WIDTH = GRID_RIGHT - GRID_LEFT
const HOUR_WIDTH = GRID_WIDTH / 24
const ROW_HEIGHT = 28
const GRID_TOP = 90
const STATUS_ORDER = ['off_duty', 'sleeper', 'driving', 'on_duty']
const STATUS_LABELS = ['Off Duty', 'Sleeper Berth', 'Driving', 'On Duty (Not Driving)']

const HOUR_LABELS = [
  'M', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11',
  'N', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', 'M',
]

function computeTotals(events) {
  const totals = { off_duty: 0, sleeper: 0, driving: 0, on_duty: 0 }
  events.forEach((e) => {
    if (totals[e.status] !== undefined) {
      totals[e.status] += e.end - e.start
    }
  })
  return totals
}

function formatHours(h) {
  const hrs = Math.floor(h)
  const mins = Math.round((h - hrs) * 60)
  if (mins === 0) return `${hrs}`
  return `${hrs}:${mins.toString().padStart(2, '0')}`
}

export default function LogSheet({ log }) {
  const { date, total_miles, events, remarks } = log
  const totals = computeTotals(events)
  const totalAllRows = GRID_TOP + STATUS_ORDER.length * ROW_HEIGHT
  const remarksY = totalAllRows + 30
  const svgHeight = remarksY + 20 + Math.max(remarks.length, 1) * 16 + 20

  const segments = []
  events.forEach((event) => {
    const rowIdx = STATUS_ORDER.indexOf(event.status)
    if (rowIdx === -1) return
    segments.push({ ...event, rowIdx })
  })

  // Build transition lines between consecutive segments of different status
  const transitions = []
  const sorted = [...segments].sort((a, b) => a.start - b.start)
  for (let i = 1; i < sorted.length; i++) {
    const prev = sorted[i - 1]
    const curr = sorted[i]
    if (prev.rowIdx !== curr.rowIdx && Math.abs(prev.end - curr.start) < 0.02) {
      const x = GRID_LEFT + curr.start * HOUR_WIDTH
      const y1 = GRID_TOP + prev.rowIdx * ROW_HEIGHT + ROW_HEIGHT / 2
      const y2 = GRID_TOP + curr.rowIdx * ROW_HEIGHT + ROW_HEIGHT / 2
      transitions.push({ x, y1, y2 })
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-x-auto">
      <svg
        viewBox={`0 0 780 ${svgHeight}`}
        className="w-full"
        style={{ minWidth: 700 }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Header */}
        <rect x="0" y="0" width="780" height="50" fill="#f8fafc" />
        <line x1="0" y1="50" x2="780" y2="50" stroke="#cbd5e1" strokeWidth="1" />

        <text x="15" y="20" fontSize="11" fill="#64748b" fontFamily="sans-serif">
          DRIVER'S DAILY LOG
        </text>
        <text x="15" y="38" fontSize="14" fontWeight="bold" fill="#1e293b" fontFamily="sans-serif">
          {date}
        </text>
        <text x="200" y="20" fontSize="10" fill="#64748b" fontFamily="sans-serif">
          Total Miles Driven
        </text>
        <text x="200" y="38" fontSize="14" fontWeight="bold" fill="#1e293b" fontFamily="sans-serif">
          {Math.round(total_miles)}
        </text>
        <text x="380" y="20" fontSize="10" fill="#64748b" fontFamily="sans-serif">
          Carrier / Vehicle
        </text>
        <text x="380" y="38" fontSize="11" fill="#94a3b8" fontFamily="sans-serif" fontStyle="italic">
          ________________________________
        </text>
        <text x="600" y="20" fontSize="10" fill="#64748b" fontFamily="sans-serif">
          Rule Set
        </text>
        <text x="600" y="38" fontSize="11" fontWeight="bold" fill="#1e293b" fontFamily="sans-serif">
          Property 70hr/8day
        </text>

        {/* Column header: hours */}
        <text x="15" y="72" fontSize="9" fill="#64748b" fontFamily="sans-serif">
          Status
        </text>
        {HOUR_LABELS.map((label, i) => (
          <text
            key={i}
            x={GRID_LEFT + i * HOUR_WIDTH}
            y="72"
            fontSize="8"
            fill="#64748b"
            textAnchor="middle"
            fontFamily="sans-serif"
          >
            {label}
          </text>
        ))}
        <text x={GRID_RIGHT + 15} y="72" fontSize="9" fill="#64748b" fontFamily="sans-serif">
          Total
        </text>

        {/* Grid background */}
        <rect
          x={GRID_LEFT}
          y={GRID_TOP}
          width={GRID_WIDTH}
          height={STATUS_ORDER.length * ROW_HEIGHT}
          fill="#fff"
          stroke="#94a3b8"
          strokeWidth="1"
        />

        {/* Row labels and horizontal grid lines */}
        {STATUS_ORDER.map((_, rowIdx) => {
          const y = GRID_TOP + rowIdx * ROW_HEIGHT
          return (
            <g key={rowIdx}>
              <line x1={GRID_LEFT} y1={y} x2={GRID_RIGHT} y2={y} stroke="#e2e8f0" strokeWidth="0.5" />
              <text
                x={GRID_LEFT - 5}
                y={y + ROW_HEIGHT / 2 + 3}
                fontSize="8"
                fill="#475569"
                textAnchor="end"
                fontFamily="sans-serif"
              >
                {STATUS_LABELS[rowIdx]}
              </text>
              {/* Total hours per row */}
              <text
                x={GRID_RIGHT + 15}
                y={y + ROW_HEIGHT / 2 + 3}
                fontSize="9"
                fill="#1e293b"
                fontWeight="bold"
                fontFamily="sans-serif"
              >
                {formatHours(totals[STATUS_ORDER[rowIdx]])}
              </text>
            </g>
          )
        })}
        {/* Bottom grid line */}
        <line
          x1={GRID_LEFT}
          y1={GRID_TOP + STATUS_ORDER.length * ROW_HEIGHT}
          x2={GRID_RIGHT}
          y2={GRID_TOP + STATUS_ORDER.length * ROW_HEIGHT}
          stroke="#94a3b8"
          strokeWidth="1"
        />

        {/* Vertical grid lines - every hour */}
        {Array.from({ length: 25 }, (_, i) => {
          const x = GRID_LEFT + i * HOUR_WIDTH
          return (
            <line
              key={`h${i}`}
              x1={x}
              y1={GRID_TOP}
              x2={x}
              y2={GRID_TOP + STATUS_ORDER.length * ROW_HEIGHT}
              stroke="#cbd5e1"
              strokeWidth={i === 0 || i === 12 || i === 24 ? '1' : '0.5'}
            />
          )
        })}

        {/* Quarter-hour ticks */}
        {Array.from({ length: 96 }, (_, i) => {
          if (i % 4 === 0) return null
          const x = GRID_LEFT + (i / 4) * HOUR_WIDTH
          return (
            <line
              key={`q${i}`}
              x1={x}
              y1={GRID_TOP}
              x2={x}
              y2={GRID_TOP + STATUS_ORDER.length * ROW_HEIGHT}
              stroke="#e2e8f0"
              strokeWidth="0.25"
              strokeDasharray="2,2"
            />
          )
        })}

        {/* Filled log lines - horizontal bars */}
        {segments.map((seg, i) => {
          const x1 = GRID_LEFT + seg.start * HOUR_WIDTH
          const x2 = GRID_LEFT + seg.end * HOUR_WIDTH
          const y = GRID_TOP + seg.rowIdx * ROW_HEIGHT + ROW_HEIGHT / 2
          if (x2 - x1 < 0.5) return null
          const colors = ['#22c55e', '#8b5cf6', '#ef4444', '#f59e0b']
          return (
            <line
              key={`seg${i}`}
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              stroke={colors[seg.rowIdx]}
              strokeWidth="3"
              strokeLinecap="round"
            />
          )
        })}

        {/* Vertical transition lines */}
        {transitions.map((t, i) => (
          <line
            key={`tr${i}`}
            x1={t.x}
            y1={t.y1}
            x2={t.x}
            y2={t.y2}
            stroke="#334155"
            strokeWidth="1.5"
          />
        ))}

        {/* Remarks section */}
        <line x1="15" y1={remarksY - 10} x2="760" y2={remarksY - 10} stroke="#e2e8f0" strokeWidth="0.5" />
        <text x="15" y={remarksY + 4} fontSize="9" fill="#64748b" fontFamily="sans-serif">
          REMARKS
        </text>
        {remarks.map((r, i) => (
          <text
            key={i}
            x="15"
            y={remarksY + 20 + i * 16}
            fontSize="10"
            fill="#334155"
            fontFamily="sans-serif"
          >
            {r}
          </text>
        ))}
      </svg>
    </div>
  )
}
