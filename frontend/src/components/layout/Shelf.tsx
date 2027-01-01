// Decorative reading room: shelves of books, a tall window and a lamp.
const BOOKS: [number, number, string][] = [
  [26, 96, 'b1'], [20, 82, 'b2'], [34, 104, 'b3'], [18, 88, 'b4'], [28, 74, 'b5'], [22, 100, 'b1'],
  [30, 90, 'b4'], [18, 78, 'b3'], [26, 102, 'b2'], [24, 86, 'b5'], [32, 94, 'b1'], [20, 80, 'b4'],
]

function Row({ y, from, count, x }: { y: number; from: number; count: number; x: number }) {
  const books = Array.from({ length: count }, (_, i) => BOOKS[(from + i) % BOOKS.length])
  return (
    <g>
      {books.map(([w, h, c], i) => {
        const at = x + books.slice(0, i).reduce((sum, book) => sum + book[0] + 2, 0)
        return (
          <g key={i}>
            <rect className={c} x={at} y={y - h} width={w} height={h} rx="2" />
            <path className="book-band" d={`M${at} ${y - h + 16}h${w}M${at} ${y - 18}h${w}`} />
          </g>
        )
      })}
    </g>
  )
}

export function Shelf() {
  return (
    <svg className="shelf" viewBox="0 0 620 330" preserveAspectRatio="xMaxYMax meet" aria-hidden="true">
      <path className="window" d="M30 330V130a85 85 0 0 1 170 0v200z" />
      <circle className="window-light" cx="142" cy="132" r="26" />
      <path className="window-bars" d="M115 45v285M30 150h170M30 236h170" />
      <path className="case" d="M236 16h384v314H236z" />
      <Row y={138} from={0} count={11} x={256} />
      <Row y={268} from={5} count={6} x={256} />
      <path className="plank" d="M236 138h384v12H236zM236 268h384v12H236z" />
      <g className="lamp">
        <path className="lamp-glow" d="m474 196-70 84h210l-70-84z" />
        <path className="lamp-stem" d="M509 268v-76" />
        <path className="lamp-shade" d="m482 156h54l18 42h-90z" />
      </g>
    </svg>
  )
}
