import type { Metadata } from "next";
import "@fontsource-variable/familjen-grotesk";
import "@fontsource-variable/instrument-sans";
import "./globals.css";
import { Providers } from "./providers";

const siteUrl = "https://zentux.gg";
const shareImage = `${siteUrl}/compartir.jpg`;

export const metadata: Metadata = {
  title: {
    default: "Zentux | Herramientas de juego para Windows",
    template: "%s | Zentux",
  },
  description:
    "Autoclicker, optimizador y cursores para Windows. Pruébalos en la página y descarga Zentux v7, Optimizer Pro, Zentux v6 y Zentux Cursor.",
  applicationName: "Zentux",
  keywords: [
    "Zentux",
    "Zentux Gaming",
    "Zentux Gaming Tools",
    "Zentux v7",
    "Zentux Optimizer",
    "Zentux Recorder",
    "Windows Gaming Tools",
    "Gaming Performance Tools",
    "Gaming Automation Tools",
    "PC Gaming Tools",
  ],
  metadataBase: new URL("https://zentux.gg/"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Zentux | Herramientas de juego para Windows",
    description: "Autoclicker, optimizador y cursores para Windows. Pruébalos en la propia página.",
    url: "https://zentux.gg/",
    siteName: "Zentux",
    locale: "es_US",
    type: "website",
    images: [
      {
        url: shareImage,
        width: 1200,
        height: 630,
        alt: "Carrete de hilo rojo de Zentux con las cajas de sus programas",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Zentux | Herramientas de juego para Windows",
    description: "Autoclicker, optimizador y cursores para Windows. Pruébalos en la propia página.",
    images: [shareImage],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon-48.png", type: "image/png", sizes: "48x48" },
      { url: "/icon-96.png", type: "image/png", sizes: "96x96" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
