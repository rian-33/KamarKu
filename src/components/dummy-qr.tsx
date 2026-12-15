const SIZE = 29;
const QUIET = 2;
const TOTAL = SIZE + QUIET * 2;

function hashSeed(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function finderBox(row: number, col: number) {
  return (r: number, c: number) => r >= row - 1 && r <= row + 7 && c >= col - 1 && c <= col + 7;
}

function createMatrix(value: string) {
  let state = hashSeed(value) || 1;
  const next = () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
  const matrix = Array.from({ length: SIZE }, () => Array<boolean>(SIZE).fill(false));
  const reserved = [
    finderBox(0, 0),
    finderBox(0, SIZE - 7),
    finderBox(SIZE - 7, 0),
    (r: number, c: number) => r >= SIZE - 9 && r <= SIZE - 5 && c >= SIZE - 9 && c <= SIZE - 5,
  ];
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (!reserved.some((isReserved) => isReserved(row, col))) matrix[row][col] = next() > 0.52;
    }
  }
  for (let index = 8; index < SIZE - 8; index += 1) {
    matrix[6][index] = index % 2 === 0;
    matrix[index][6] = index % 2 === 0;
  }
  const drawFinder = (row: number, col: number) => {
    for (let r = 0; r < 7; r += 1) {
      for (let c = 0; c < 7; c += 1) {
        const border = r === 0 || r === 6 || c === 0 || c === 6;
        const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        matrix[row + r][col + c] = border || center;
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, SIZE - 7);
  drawFinder(SIZE - 7, 0);
  const alignment = SIZE - 7;
  for (let r = 0; r < 5; r += 1) {
    for (let c = 0; c < 5; c += 1) {
      const border = r === 0 || r === 4 || c === 0 || c === 4;
      const center = r === 2 && c === 2;
      matrix[alignment + r][alignment + c] = border || center;
    }
  }
  return matrix;
}

export function DummyQr({ value, size = 224 }: { value: string; size?: number }) {
  const matrix = createMatrix(value);
  const cells: { key: string; x: number; y: number }[] = [];
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      if (matrix[row][col]) cells.push({ key: `${row}-${col}`, x: col + QUIET, y: row + QUIET });
    }
  }
  return (
    <svg width={size} height={size} viewBox={`0 0 ${TOTAL} ${TOTAL}`} role="img" aria-label="QRIS pembayaran dummy" shapeRendering="crispEdges">
      <rect width={TOTAL} height={TOTAL} fill="#fff" />
      <g fill="#132b22">
        {cells.map((cell) => <rect key={cell.key} x={cell.x} y={cell.y} width={1} height={1} />)}
      </g>
    </svg>
  );
}
