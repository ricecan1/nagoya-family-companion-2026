import type { Metadata, Viewport } from "next";
import "leaflet/dist/leaflet.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://nagoya-family-companion-2026.ricecan.chatgpt.site"),
  title: "2026 名古屋親子團｜Family Travel Companion",
  description: "五天行程、即時重排、地圖、購物與用餐，一個旅途中隨手可用的家庭旅行 Companion。",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "名古屋親子團" },
  icons: { icon: "/favicon.svg", apple: "/favicon.svg" },
  openGraph: {
    title: "2026 名古屋喵星球雙樂園五日",
    description: "名古屋親子團 Family Travel Companion｜每日導航、園區攻略、購物、美食與預約一次完成。",
    type: "website",
    locale: "zh_TW",
    images: [{ url: "/og.png", width: 1731, height: 909, alt: "2026 名古屋親子團 Family Travel Companion" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "2026 名古屋喵星球雙樂園五日",
    description: "手機優先的名古屋親子團旅行 Companion。",
    images: ["/og.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
  themeColor: "#102438",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="zh-Hant"><head><meta name="apple-mobile-web-app-capable" content="yes"/></head><body>{children}</body></html>;
}
