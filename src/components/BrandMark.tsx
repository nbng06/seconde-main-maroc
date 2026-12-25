export function BrandMark({
  className = "h-7 w-7",
  inverted = false,
}: {
  className?: string;
  inverted?: boolean;
}) {
  const bg = inverted ? "#F7F4EE" : "#1C1917";
  const fg = inverted ? "#1C1917" : "#F7F4EE";
  const accent = "#8C6D46";

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      className={className}
      aria-hidden="true"
    >
      <rect width="64" height="64" rx="8" fill={bg} />
      <rect
        x="6"
        y="6"
        width="52"
        height="52"
        rx="5"
        fill="none"
        stroke={accent}
        strokeWidth="1.5"
        strokeOpacity="0.75"
      />
      <path
        d="M18 46V20L32 37L46 20V46"
        fill="none"
        stroke={fg}
        strokeWidth="3.2"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <line x1="25" y1="15" x2="39" y2="15" stroke={accent} strokeWidth="2.2" />
    </svg>
  );
}
