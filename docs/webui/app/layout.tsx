import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Lunexa", template: "%s · Lunexa" },
  description: "A premium 30-page SaaS frontend, customer dashboard, and admin dashboard template."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
