export default function PixelMark({ mark, className = 'mark' }) {
  const colors =
    mark === 'X'
      ? { fill: '#ff3b30', hi: '#ff8a7a', lo: '#b3201a', line: '#3a0d0d' }
      : { fill: '#2f8cf0', hi: '#7cc4ff', lo: '#1a5fb0', line: '#0b2a55' };
  function inside(x, y) {
    if (mark === 'X')
      return (
        x >= 1 &&
        y >= 1 &&
        x <= 14 &&
        y <= 14 &&
        (Math.abs(x - y) <= 1.2 || Math.abs(x + y - 15) <= 1.2)
      );
    const distance = Math.hypot(x - 7.5, y - 7.5);
    return distance <= 6.9 && distance >= 3.7;
  }
  const pixels = [];
  for (let y = 0; y < 16; y++)
    for (let x = 0; x < 16; x++) {
      const inShape = inside(x, y);
      const adjacent = [-1, 0, 1].some((dx) =>
        [-1, 0, 1].some((dy) => (dx || dy) && inside(x + dx, y + dy)),
      );
      if (!inShape && !adjacent) continue;
      const light = inShape && (!inside(x - 1, y) || !inside(x, y - 1));
      const shade = inShape && (!inside(x + 1, y) || !inside(x, y + 1));
      pixels.push(
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="1"
          height="1"
          fill={inShape ? (light ? colors.hi : shade ? colors.lo : colors.fill) : colors.line}
        />,
      );
    }
  return (
    <svg className={className} viewBox="0 0 16 16" aria-hidden="true" shapeRendering="crispEdges">
      {pixels}
    </svg>
  );
}
