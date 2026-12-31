import { BACKGROUND_SPRITES } from '../../assets/BackgroundSprites.js';

function Sprite({ name, color }) {
  const { rows, pixel } = BACKGROUND_SPRITES[name];
  return (
    <svg width={rows[0].length * pixel} height={rows.length * pixel} fill={color}>
      {rows.map((row, y) =>
        [...row].map(
          (cell, x) =>
            cell === '#' && (
              <rect key={x} x={x * pixel} y={y * pixel} width={pixel} height={pixel} />
            ),
        ),
      )}
    </svg>
  );
}

const rows = [['#7cff6b', '#7cff6b', '#4de1ff', '#4de1ff', '#ff3b9a'], Array(5).fill('#7cff6b')];

export default function Background() {
  return (
    <div className="bg" aria-hidden="true">
      <div className="bg-layer stars-a" />
      <div className="bg-layer stars-b" />
      {rows.map((colors, row) => (
        <div key={row} className="bg-march" style={{ top: row ? '21vh' : '13.75vh' }}>
          {colors.map((color, index) => (
            <Sprite key={index} name="invader" color={color} />
          ))}
        </div>
      ))}
      <div className="bg-ufo" style={{ top: '8vh' }}>
        <Sprite name="ufo" color="#ff3b30" />
      </div>
      <div className="bg-rocket" style={{ left: '7%', bottom: -80 }}>
        <Sprite name="rocket" color="white" />
      </div>
      <div className="bg-rocket" style={{ right: '8%', bottom: -380 }}>
        <Sprite name="rocket" color="#4de1ff" />
      </div>
      <div className="bg-layer bg-crt" />
    </div>
  );
}
