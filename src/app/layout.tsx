import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource/oswald/500.css";
import "@fontsource/oswald/600.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Thijs Fit",
  description: "Persoonlijk dashboard voor training, voeding en herstel.",
  appleWebApp: { capable: true, title: "Thijs Fit", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = {
  themeColor: "#111415",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="nl">
      <body>{children}</body>
    </html>
  );
}
