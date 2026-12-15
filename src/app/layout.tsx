import type { Metadata, Viewport } from "next";
import { Geist_Mono, Host_Grotesk, Instrument_Serif, Pixelify_Sans } from "next/font/google";
import { Providers } from "@/components/Providers";
import { site } from "@/content/site";
import "./globals.css";

const host = Host_Grotesk({
  variable: "--font-host",
  subsets: ["latin"],
  weight: ["300", "400", "500"],
});

const instrument = Instrument_Serif({
  variable: "--font-instrument",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const pixel = Pixelify_Sans({
  variable: "--font-pixel",
  subsets: ["latin"],
  weight: ["400"],
});

const title = `${site.legalName} | Web, Mobile & AI Development`;

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL to the real domain so preview images get absolute URLs.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.legalName, title, description: site.description },
  twitter: { card: "summary_large_image", title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#efeeea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${host.variable} ${instrument.variable} ${geistMono.variable} ${pixel.variable} antialiased`}
    >
      <body className="min-h-svh bg-paper text-ink">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
