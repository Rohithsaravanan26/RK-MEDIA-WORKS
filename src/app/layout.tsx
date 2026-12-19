import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Oswald, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "motion/react";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "RK Media Works — Every Frame Has a Feeling",
    template: "%s | RK Media Works",
  },
  description:
    "Creative video editing and cinematic storytelling studio. Wedding films, pre-weddings, real estate, live events, motion graphics, and AI-assisted edits.",
  icons: {
    icon: "/brand/rk-logo.jpg",
  },
};

export const viewport: Viewport = {
  themeColor: "#111111",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${oswald.variable} ${jakarta.variable} ${jetbrains.variable}`}
    >
      <body className="bg-rk-black text-rk-white antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-rk-yellow focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:font-semibold focus:text-rk-black focus:uppercase focus:tracking-widest"
        >
          Skip to content
        </a>
        <div className="film-grain" aria-hidden="true" />
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
      </body>
    </html>
  );
}
