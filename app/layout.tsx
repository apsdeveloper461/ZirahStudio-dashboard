import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/next";
import { Outfit } from "next/font/google";
import "./globals.css";

const body = Outfit({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: "FemaleBazaar Admin",
    template: "%s | FemaleBazaar Admin",
  },
  description: "FemaleBazaar admin panel for products, orders, and analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${body.variable} h-full antialiased`}>
      <body className="min-h-full bg-fb-cream font-sans text-fb-ink">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
