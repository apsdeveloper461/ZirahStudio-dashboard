type Point = { label: string; value: number };

type LineChartProps = {
  data: Point[];
  maxY?: number;
  filled?: boolean;
  color?: string;
  gradientId?: string;
};

export default function LineChart({
  data,
  maxY,
  filled = false,
  color = "#ea0066",
  gradientId = "fbFill",
}: LineChartProps) {
  const width = 560;
  const height = 220;
  const padX = 36;
  const padY = 24;
  const chartW = width - padX * 2;
  const chartH = height - padY * 2;
  const peak = maxY ?? Math.max(...data.map((d) => d.value), 1);

  const points = data.map((d, i) => {
    const x = padX + (i / Math.max(data.length - 1, 1)) * chartW;
    const y = padY + chartH - (d.value / peak) * chartH;
    return { ...d, x, y };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${padX},${padY + chartH} ${line} ${padX + chartW},${padY + chartH}`;

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((t) => ({
    y: padY + chartH - t * chartH,
    label:
      t === 0
        ? "0"
        : peak >= 1000
          ? `${Math.round((peak * t) / 1000)}K`
          : `${Math.round(peak * t)}`,
  }));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-[200px] w-full min-w-[300px] sm:h-[220px]"
        role="img"
        aria-label="Chart"
      >
        {yTicks.map((tick) => (
          <g key={tick.label}>
            <line
              x1={padX}
              y1={tick.y}
              x2={padX + chartW}
              y2={tick.y}
              stroke="#f0e6ea"
              strokeWidth="1"
            />
            <text
              x={padX - 8}
              y={tick.y + 4}
              textAnchor="end"
              fontSize="10"
              fill="#9a9096"
            >
              {tick.label}
            </text>
          </g>
        ))}

        {filled ? (
          <polygon points={area} fill={`url(#${gradientId})`} opacity="0.9" />
        ) : null}

        <polyline
          points={line}
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {points.map((p) => (
          <circle
            key={p.label}
            cx={p.x}
            cy={p.y}
            r="4"
            fill="#fff"
            stroke={color}
            strokeWidth="2"
          />
        ))}

        {points.map((p) => (
          <text
            key={`${p.label}-x`}
            x={p.x}
            y={height - 4}
            textAnchor="middle"
            fontSize="10"
            fill="#9a9096"
          >
            {p.label.replace("May ", "")}
          </text>
        ))}

        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.28" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
