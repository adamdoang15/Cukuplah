export function BrandLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Koin Rp di atas perisai */}
      <path
        d="M19 25C19 16.716 24.82 10 32 10C39.18 10 45 16.716 45 25"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M22.5 25C22.5 18.925 26.753 14 32 14C37.247 14 41.5 18.925 41.5 25"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <text
        x="32"
        y="24"
        textAnchor="middle"
        fill="currentColor"
        fontSize="10.5"
        fontWeight="800"
        fontFamily="system-ui, sans-serif"
      >
        Rp
      </text>

      {/* Perisai / kantong utama */}
      <path
        d="M14 29C14 26.791 15.791 25 18 25H46C48.209 25 50 26.791 50 29V41C50 49.5 41 55.5 32 58.5C23 55.5 14 49.5 14 41V29Z"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />

      {/* Tab pita di kanan atas */}
      <path
        d="M50 28H55.5L53.5 31L55.5 34H50"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Siluet rumah di dalam perisai */}
      <path
        d="M20 52V40L32 32.5V57.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M32 34L44 41.5V51.5"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M39.5 38.5V34.5H42V40"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
