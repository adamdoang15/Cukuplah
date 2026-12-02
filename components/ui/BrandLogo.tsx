export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Koin Rp melingkar dengan jarak di atas perisai */}
      <path
        d="M20.8 23.5A13.5 13.5 0 1 1 43.2 23.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M24.4 22.8A10.2 10.2 0 1 1 39.6 22.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <text
        x="32"
        y="19.5"
        textAnchor="middle"
        fill="currentColor"
        fontSize="9.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        Rp
      </text>

      {/* Perisai utama */}
      <path
        d="M15 30.5C15 28.3 16.8 26.5 19 26.5H45C47.2 26.5 49 28.3 49 30.5V42C49 50.2 40.5 56.2 32 59.2C23.5 56.2 15 50.2 15 42V30.5Z"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Tab pita di kanan atas */}
      <path
        d="M49 29H55.5L53.2 32L55.5 35H49"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Siluet rumah kiri & kanan dengan celah pemisah di tengah */}
      <path
        d="M20 52V41.5L30.2 34.5V58"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M33.8 58V34.5L44 41.5V52"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39.5 38.4V34.5H42V40.1"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
