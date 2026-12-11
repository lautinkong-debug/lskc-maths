/** A road running into graph paper, with three answer gates A, B and C. */
export default function Thumbnail({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 320 176" className={className} aria-hidden="true">
      <path
        d="M0 44H320M0 88H320M0 132H320M64 0V176M128 0V176M192 0V176M256 0V176"
        className="stroke-grid"
      />
      <path d="M140 52H180L262 176H58Z" className="fill-navy" />
      <path
        d="M160 60V74M160 88V106M160 122V146M160 160V176"
        className="stroke-paper"
        strokeWidth="3"
      />
      <path
        d="M96 30H128V48H96ZM144 30H176V48H144ZM192 30H224V48H192Z"
        className="fill-paper stroke-navy"
        strokeWidth="2"
      />
      {["A", "B", "C"].map((letter, i) => (
        <text
          key={letter}
          x={112 + i * 48}
          y={44}
          textAnchor="middle"
          className="fill-navy"
          fontSize="14"
          fontWeight="700"
        >
          {letter}
        </text>
      ))}
      <path
        d="M144 128H176L180 150H140Z"
        className="fill-highlight stroke-graphite"
        strokeWidth="2"
      />
      <circle cx="148" cy="152" r="6" className="fill-graphite" />
      <circle cx="172" cy="152" r="6" className="fill-graphite" />
      <path
        d="M160 120V92"
        className="stroke-highlight"
        strokeWidth="3"
        strokeDasharray="4 4"
      />
    </svg>
  );
}
