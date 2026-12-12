import type { Metadata } from "next";
import { Inter, Space_Grotesk, Space_Mono } from "next/font/google";
import Script from "next/script";
import type { ReactNode } from "react";
import { Efecte, SCRIPT_MISCARE } from "@/components/efecte/Efecte";
import "./globals.css";

const titlu = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
  variable: "--font-titlu",
});

const text = Inter({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-text",
});

const mono = Space_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "700"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "OVRlap",
  description: "Potrivire între branduri și creatori de conținut.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ro" className={`${titlu.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        {/* pune clasa „miscare” înainte de prima afișare; vezi components/efecte/Efecte.tsx */}
        <Script id="miscare" strategy="beforeInteractive">
          {SCRIPT_MISCARE}
        </Script>
        {children}
        <Efecte />
      </body>
    </html>
  );
}
