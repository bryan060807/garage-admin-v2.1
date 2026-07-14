import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Garage Admin — Control Room",
  description: "Evidence-first operator console for AIBRY infrastructure.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
