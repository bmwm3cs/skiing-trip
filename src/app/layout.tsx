import type { Metadata, Viewport } from "next";
import { Noto_Sans_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { CurrencyProvider } from "@/components/currency";
import { LocaleProvider } from "@/i18n/locale";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

const arabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-arabic",
});

export const metadata: Metadata = {
  title: {
    default: "Snowboard Trip Decider",
    template: "%s · Snowboard Trip",
  },
  description:
    "Compare Almaty, Gudauri, Rosa Khutor and Shahdag, then let the group pick the mid-January snowboard trip.",
  applicationName: "Snowboard Trip Decider",
  appleWebApp: {
    capable: true,
    title: "Snow Trip",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: "#efefed",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className={`${jakarta.variable} ${arabic.variable} h-full antialiased`}>
      <body className="min-h-full font-sans text-foreground">
        <LocaleProvider>
          <CurrencyProvider>{children}</CurrencyProvider>
        </LocaleProvider>
        <Analytics />
      </body>
    </html>
  );
}
