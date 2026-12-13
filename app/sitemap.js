const siteUrl = process.env.SITE_URL;
export default function sitemap() {
  return [
    {
      url: siteUrl,
      changeFrequency: 'monthly',
      priority: 1,
      images: [`${siteUrl}/og-image.jpg`],
    },
  ];
}
