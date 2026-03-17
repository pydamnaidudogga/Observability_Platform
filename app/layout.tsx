import "./globals.css";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Observa Lite", description: "Multi-tenant observability platform" };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><div className="mx-auto min-h-screen max-w-7xl px-6 py-8">{children}</div></body></html>;
}
