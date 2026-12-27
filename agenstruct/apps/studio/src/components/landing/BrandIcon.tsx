/**
 * Original Agenstruct mark: a luminous agent core (aqua) orbited by a
 * tilted ring, with a single baby-pink node on the ring. The harness
 * around the model. Drawn as inline SVG, no copied asset.
 */
export function BrandIcon({ size = 36 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      role="img"
      aria-label="Agenstruct logo"
    >
      <defs>
        <radialGradient id="agen-core" cx="0.35" cy="0.35" r="0.9">
          <stop offset="0%" stopColor="#74ffed" />
          <stop offset="55%" stopColor="#2dd4c4" />
          <stop offset="100%" stopColor="#171f44" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="21" stroke="#74ffed" strokeOpacity="0.25" />
      <ellipse
        cx="24"
        cy="24"
        rx="20"
        ry="8"
        stroke="#74ffed"
        strokeOpacity="0.75"
        strokeWidth="1.5"
        transform="rotate(-24 24 24)"
      />
      <circle cx="24" cy="24" r="10" fill="url(#agen-core)" />
      <circle cx="24" cy="24" r="10" stroke="#74ffed" strokeOpacity="0.6" />
      <circle cx="40.5" cy="14.5" r="3.5" fill="#ff81d1" />
      <circle cx="40.5" cy="14.5" r="6" stroke="#ff81d1" strokeOpacity="0.35" />
      <circle cx="8" cy="33" r="2" fill="#74ffed" opacity="0.8" />
    </svg>
  );
}
