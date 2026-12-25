import "./globals.css";
import Link from "next/link";
import Image from "next/image";
import { Oswald, Source_Sans_3 } from "next/font/google";
import logo from "../public/images/the-beekeeper-2-logo.webp";
import { SITE, PAGES } from "../lib/data";
import { Ld } from "../lib/seo";
import AdScripts from "../components/AdScripts";

const head = Oswald({ subsets: ["latin"], variable: "--head", display: "swap", preload: true });
const body = Source_Sans_3({ subsets: ["latin"], variable: "--body", display: "swap", preload: true });

export const metadata = {
  metadataBase: new URL(SITE),
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "16x16 32x32 48x48", type: "image/x-icon" },
      { url: "/icon.svg", type: "image/svg+xml", sizes: "any" },
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  verification: {
    google: process.env.GOOGLE_SITE_VERIFICATION || "JeE2kxKBuEuJOicHqKjjiKyDqAbdp-NqJ840f95WV9c",
    other: {
      "msvalidate.01": process.env.BING_VERIFICATION || "2253C89A7D44233150438BCF3D72B121",
    },
  },
  other: { "content-language": "en-US", "geo.region": "US" },
};

export default function Layout({ children }) {
  return (
    <html lang="en-US" className={`${head.variable} ${body.variable}`}>
      <body>
        <header>
          <nav className="wrap" aria-label="Main">
            <Link href="/"><Image src={logo} alt="The Beekeeper 2 fan guide home" sizes="150px" priority /></Link>
            {Object.entries(PAGES).slice(0, 5).map(([s, p]) => <Link key={s} href={`/${s}`}>{p.nav}</Link>)}
          </nav>
        </header>
        <main>{children}</main>
        <footer><p className="wrap">Unofficial fan site. Not affiliated with Amazon MGM Studios, Miramax or the cast. Ad-supported; uses cookies and session storage to limit ad frequency.</p></footer>
        <Ld data={{ "@context": "https://schema.org", "@type": "WebSite", name: "The Beekeeper 2 Fan Guide", url: SITE, inLanguage: "en-US" }} />
        <AdScripts />
      </body>
    </html>
  );
}
