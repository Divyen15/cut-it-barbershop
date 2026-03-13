import type { Metadata } from "next";
import { Bebas_Neue, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import { Navbar } from "../components/Navbar";
import { ScrollFeatures } from "../components/ScrollFeatures";

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "CUT IT BARBER SHOP | Conway, SC",
  description:
    "Premium haircuts and barbershop services in Conway, SC. Book your appointment online today.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${bebas.variable} bg-[#0a0a0a] text-white antialiased`}
      >
        <ScrollFeatures />
        <Navbar />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "#111111",
              color: "#ffffff",
              border: "1px solid rgba(201,168,76,0.45)",
            },
          }}
        />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}

