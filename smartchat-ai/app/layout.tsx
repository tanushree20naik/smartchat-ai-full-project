import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SmartChat AI",
  description: "A general-purpose AI chatbot built with Next.js and Gemini.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
