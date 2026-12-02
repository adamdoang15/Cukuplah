import { ImageResponse } from "next/og";

const SIZE_MAP: Record<string, number> = {
  "192.png": 192,
  "512.png": 512,
  "apple.png": 180,
};

export async function GET(
  _req: Request,
  context: { params: Promise<{ file: string }> },
) {
  const { file } = await context.params;
  const size = SIZE_MAP[file] ?? 512;
  const isApple = file === "apple.png";
  const iconSize = Math.round(size * 0.72);
  const rpSize = Math.round(iconSize * 0.148);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F2854",
          borderRadius: isApple ? 0 : Math.round(size * 0.22),
          position: "relative",
        }}
      >
        <div
          style={{
            width: iconSize,
            height: iconSize,
            display: "flex",
            position: "relative",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <svg
            width={iconSize}
            height={iconSize}
            viewBox="0 0 64 64"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M20.8 23.5A13.5 13.5 0 1 1 43.2 23.5"
              stroke="#BDE8F5"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M24.4 22.8A10.2 10.2 0 1 1 39.6 22.8"
              stroke="#BDE8F5"
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M15 30.5C15 28.3 16.8 26.5 19 26.5H45C47.2 26.5 49 28.3 49 30.5V42C49 50.2 40.5 56.2 32 59.2C23.5 56.2 15 50.2 15 42V30.5Z"
              stroke="#BDE8F5"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />
            <path
              d="M49 29H55.5L53.2 32L55.5 35H49"
              stroke="#BDE8F5"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M20 52V41.5L30.2 34.5V58"
              stroke="#BDE8F5"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M33.8 58V34.5L44 41.5V52"
              stroke="#BDE8F5"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M39.5 38.4V34.5H42V40.1"
              stroke="#BDE8F5"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div
            style={{
              position: "absolute",
              top: Math.round(iconSize * 0.165),
              left: 0,
              right: 0,
              display: "flex",
              justifyContent: "center",
              color: "#BDE8F5",
              fontSize: rpSize,
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            Rp
          </div>
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}
