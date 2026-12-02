import type { Metadata } from "next";
import { Space_Grotesk, Space_Mono } from "next/font/google";
import "./globals.css";

const display = Space_Grotesk({ variable: "--font-display", subsets: ["latin"] });
const mono = Space_Mono({ variable: "--font-mono", weight: ["400", "700"], subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rasyid Abqari Hasibuan — FullStack Developer",
  description: "Portofolio Rasyid Abqari Hasibuan — FullStack Developer yang membangun produk digital dengan karakter.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body className={`${display.variable} ${mono.variable}`}>{children}</body></html>;
}
