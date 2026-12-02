import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Cukuplah - cukup hari ini, tenang masa depan",
    short_name: "Cukuplah",
    description:
    "Aplikasi pencatatan keuangan keluarga, tabungan, anggaran bulanan, dan laporan kas bersama.",
    start_url: "/",
    display: "standalone",
    background_color: "#FFFFFF",
    theme_color: "#0F2854",
    orientation: "portrait",
    icons: [
      {
        src: "/pwa-icon/192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/pwa-icon/512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
