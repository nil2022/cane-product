import { Analytics } from "@vercel/analytics/next";
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://cane-launch.afloatchili33.chatgpt.site";
const title = "Cane. — Sweet by Nature";
const description =
  "Freshly pressed sugarcane juice. Follow the journey from cane to your first sip.";

export const metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: "Cane.",
  alternates: { canonical: "/" },
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Cane.",
    title,
    description,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Cane. Fresh sugarcane juice — Sweet by Nature",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" as="image" href="/frames/5.webp" />
        <link rel="stylesheet" href="/style.css" />
      </head>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
