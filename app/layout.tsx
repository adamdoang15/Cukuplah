import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { BrandSplash } from "@/components/ui/BrandSplash";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
  variable: "--font-jakarta",
});

export const metadata: Metadata = {
  title: "Cukuplah: catat, pantau, atur keuangan keluarga",
  description:
    "Cukuplah: cukup hari ini, tenang masa depan.",
  icons: {
    icon: "/icon.svg",
    apple: "/pwa-icon/apple.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Cukuplah",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0F2854",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F8FAFC] font-sans text-slate-800">
        <BrandSplash />
        {children}
      </body>
    </html>
  );
}
