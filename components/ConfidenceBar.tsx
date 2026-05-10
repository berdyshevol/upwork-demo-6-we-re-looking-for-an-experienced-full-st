export function ConfidenceBar({ value }: { value: number }) {
  const pct = Math.round(value * 100);
  const color =
    value >= 0.8
      ? "bg-danger"
      : value >= 0.5
        ? "bg-warn"
        : value >= 0.25
          ? "bg-yellow-400"
          : "bg-accent";
  return (
    <div className="flex items-center gap-2 min-w-[120px]">
      <div className="flex-1 h-1.5 bg-panel2 rounded-full overflow-hidden border border-line">
        <div
          className={`h-full ${color}`}
          style={{ width: `${Math.max(2, pct)}%` }}
        />
      </div>
      <span className="text-xs font-mono tabular-nums text-muted w-9 text-right">
        {value.toFixed(2)}
      </span>
    </div>
  );
}
