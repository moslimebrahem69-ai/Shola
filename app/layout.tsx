import type { Metadata, Viewport } from "next";
import { Rubik, Tajawal } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const display = Rubik({ subsets: ["arabic", "latin"], variable: "--font-display", display: "swap" });
const body = Tajawal({ subsets: ["arabic", "latin"], weight: ["400", "500", "700", "800"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "شعلة | نظام المذاكرة",
  description: "مؤقت تركيز (بومودورو) ومهام وامتحانات وملاحظات وإحصائيات في تطبيق واحد يشتغل على الموبايل واللابتوب وبدون إنترنت.",
  appleWebApp: { capable: true, title: "شعلة", statusBarStyle: "black-translucent" },
  icons: { apple: "/icons/apple-touch-icon.png" },
};
export const viewport: Viewport = { themeColor: "#14110F", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${display.variable} ${body.variable}`}>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
