
import type { Metadata } from "next";
import { Suspense } from "react";
import { Montserrat, Plus_Jakarta_Sans } from "next/font/google";

import "./globals.css";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { CartProvider } from "@/context/cart-context";

const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-heading",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Grandway | Explore Beyond",
    template: "%s | Grandway",
  },
  description:
    "Discover extraordinary destinations, plan unforgettable journeys and book your next adventure with Grandway.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${montserrat.variable} ${plusJakartaSans.variable}`}
      >
        <CartProvider>
          <Suspense fallback={<div className="h-20" />}>
            <Header />
          </Suspense>

          <main className="min-h-screen">{children}</main>

          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
