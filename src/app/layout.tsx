import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import Providers from "./providers";
import { publicMetadata, webOrigin } from "../lib/seo";
import { SYSTEM_THEME_SCRIPT, THEME_COLORS } from "../features/theme/theme";
import "../styles.css";
import "../loading.css";
export const metadata: Metadata = {
  metadataBase: new URL(webOrigin()),
  ...publicMetadata({
    title: "Cato — Tu catálogo de tecnología en un solo link.",
    description:
      "Creá un catálogo para vender iPhones, celulares y electrodomésticos. Mostrá precios y estado de cada producto y recibí consultas por WhatsApp.",
  }),
};
export async function generateViewport(): Promise<Viewport> {
  const saved = (await cookies()).get("propi-theme")?.value;
  return {
    width: "device-width", initialScale: 1, viewportFit: "cover",
    themeColor: saved ? THEME_COLORS[saved === "dark" ? "dark" : "light"] : [
      { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
      { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
    ],
  };
}
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const nonce = (await headers()).get("x-nonce") || undefined;
  const saved = (await cookies()).get("propi-theme")?.value;
  const theme = saved === "dark" ? "dark" : "light";
  return (
    <html lang="es-AR" data-theme={theme} suppressHydrationWarning>
      <head>
        {!saved && <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: SYSTEM_THEME_SCRIPT }} />}
        <link rel="icon" href="/favicon.svg?v=cato" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@400;500;600;700&family=Inter:wght@400;450;500;550;600;650;700;750;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Providers initialTheme={theme}>{children}</Providers>
      </body>
    </html>
  );
}
