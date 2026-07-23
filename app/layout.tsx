import type { Metadata } from "next";
import "./globals.css";
import { DataProvider } from "./lib/DataContext";
import { ThemeProvider } from "./components/ThemeProvider";
import Nav from "./components/Nav";

export const metadata: Metadata = {
  title: "MSG/SEVIRI Product Dashboard",
  description:
    "Browse, overlay and understand MSG/SEVIRI satellite products over the Pakistan / South-Asia region.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-app text-main">
        <ThemeProvider>
          <DataProvider>
            <Nav />
            <main>{children}</main>
          </DataProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
