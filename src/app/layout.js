import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import Providers from "@/components/Providers";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata = {
  title: "TRAVIO — Complete Global Travel Planner | Every Journey Begins With an Idea",
  description:
    "Discover real destinations across every country, calculate multi-currency budgets, split group expenses, track live spending, and plan itineraries with TRAVIO.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
