import type { Metadata } from "next";
import { IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { PrintProvider } from "@/lib/print";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "AREF · Supervision de la sécurité réseau",
  description:
    "Cockpit de supervision (SOC) du réseau scolaire régional AREF Souss-Massa — détection des menaces par règles et par IA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Ships dark by default (SOC convention); ThemeProvider restores a saved
  // light preference on mount. suppressHydrationWarning covers the attribute being swapped client-
  // side (and any browser extension that mutates <html> before hydration).
  return (
    <html
      lang="fr"
      data-theme="dark"
      suppressHydrationWarning
      className={`${plexSans.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <ThemeProvider>
          <PrintProvider>{children}</PrintProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
