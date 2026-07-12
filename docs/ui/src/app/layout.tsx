import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ISS UI Templates",
  description: "Admin and user interface templates for the media platform",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
