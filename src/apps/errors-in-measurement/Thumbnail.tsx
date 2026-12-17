/** A ruler reading 6 cm, with the half-gap either side shaded: 5.5 ≤ x < 6.5. */
export default function Thumbnail({ className }: { className?: string }) {
  const ticks = Array.from({ length: 11 }, (_, i) => 40 + i * 24);
  return (
    <svg viewBox="0 0 320 176" className={className} aria-hidden="true">
      <path
        d="M0 44H320M0 88H320M0 132H320M64 0V176M128 0V176M192 0V176M256 0V176"
        className="stroke-grid"
      />
      <rect
        x="28"
        y="70"
        width="264"
        height="44"
        rx="4"
        className="fill-paper stroke-navy"
        strokeWidth="2"
      />
      <rect x="148" y="70" width="24" height="44" className="fill-highlight" />
      {ticks.map((x, i) => (
        <path
          key={x}
          d={`M${x} 70V${i % 5 === 0 ? 92 : 84}`}
          className="stroke-navy"
          strokeWidth="2"
        />
      ))}
      <path d="M160 52V70" className="stroke-crimson" strokeWidth="3" />
      <text
        x="160"
        y="44"
        textAnchor="middle"
        className="fill-crimson"
        fontSize="15"
        fontWeight="700"
      >
        6 cm
      </text>
      <text
        x="160"
        y="146"
        textAnchor="middle"
        className="fill-navy"
        fontSize="15"
        fontWeight="700"
      >
        5.5 ≤ x &lt; 6.5
      </text>
    </svg>
  );
}
