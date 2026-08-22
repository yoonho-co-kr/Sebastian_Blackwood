type Props = {
  kind: "character" | "evidence";
  index: number;
  label: string;
  className?: string;
};

export function ArchivePhoto({ kind, index, label, className = "" }: Props) {
  const columns = kind === "character" ? 4 : 3;
  const rows = kind === "character" ? 2 : 3;
  const column = index % columns;
  const row = Math.floor(index / columns);
  const x = (column / (columns - 1)) * 100;
  const y = (row / (rows - 1)) * 100;

  return (
    <div
      role="img"
      aria-label={label}
      className={`archive-photo ${className}`}
      style={{
        backgroundImage: `url(/images/blackwood-${kind === "character" ? "characters" : "evidence"}.jpg)`,
        backgroundSize: `${columns * 100}% ${rows * 100}%`,
        backgroundPosition: `${x}% ${y}%`,
      }}
    />
  );
}
