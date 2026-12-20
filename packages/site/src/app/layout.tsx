import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "render-diff | Visual Regression for WebGL & Canvas",
  description: "Catch shader bugs, matrix errors, and frame-time regressions that unit tests miss. Deterministic, Dockerized, CI-ready.",
  keywords: ["visual regression", "WebGL", "Canvas", "Three.js", "PixiJS", "testing", "CI/CD", "pixelmatch"],
  authors: [{ name: "render-diff team" }],
  creator: "render-diff",
  publisher: "render-diff",
  robots: "index, follow",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://render-diff.dev",
    title: "render-diff | Visual Regression for WebGL & Canvas",
    description: "Catch shader bugs, matrix errors, and frame-time regressions that unit tests miss.",
    siteName: "render-diff",
  },
  twitter: {
    card: "summary_large_image",
    title: "render-diff | Visual Regression for WebGL & Canvas",
    description: "Catch shader bugs, matrix errors, and frame-time regressions that unit tests miss.",
  },
  verification: {
    google: "google-site-verification-code",
  },
};

export const viewport: Viewport = {
  themeColor: "#060010",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} font-sans dark`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-bg text-fg antialiased">
        <Header />
        <main id="main-content" className="pt-16">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}