import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Taaramayam — A sky full of stars",
  description:
    "Know exactly what to look for in tonight's sky. Weather, moon phase, and visibility — all in one place.",
  keywords: ["astronomy", "stargazing", "moon phase", "weather", "sky"],
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Taaramayam" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#020617",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body
        className={`${inter.className} min-h-full flex flex-col`}
        style={{ background: "var(--bg)", color: "var(--text)" }}
      >
        {children}
      </body>
    </html>
  );
}
