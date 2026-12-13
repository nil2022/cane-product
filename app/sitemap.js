import { siteUrl } from "../lib/site";

export default function sitemap() {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
      images: [`${siteUrl}/og-image.jpg`],
    },
  ];
}
