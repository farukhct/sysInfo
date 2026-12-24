interface ArcGaugeProps {
  label: string;
  value: number;
  sublabel?: string;
  color: string;
  size?: number;
}

export function ArcGauge({ label, value, sublabel, color, size = 112 }: ArcGaugeProps) {
  const clamped = Math.max(0, Math.min(100, Number.isFinite(value) ? value : 0));
  const strokeWidth = 9;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const arcFraction = 0.72; // 260-degree instrument arc
  const arcLength = circumference * arcFraction;
  const filled = (clamped / 100) * arcLength;
  const rotation = 140;

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size * 0.84 }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          aria-label={`${label}: ${clamped.toFixed(1)}%`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--border-hairline)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${arcLength} ${circumference}`}
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={`${filled} ${circumference}`}
            transform={`rotate(${rotation} ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dasharray 320ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pt-1">
          <span className="font-mono-num text-xl font-bold leading-none text-[var(--text-primary)]">
            {Math.round(clamped)}%
          </span>
          <span className="mt-1 text-[11px] font-medium text-[var(--text-muted)]">{label}</span>
        </div>
      </div>
      {sublabel && (
        <span className="mt-0.5 truncate max-w-full font-mono-num text-[11px] text-[var(--text-secondary)]">
          {sublabel}
        </span>
      )}
    </div>
  );
}
