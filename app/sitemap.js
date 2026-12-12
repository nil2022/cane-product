const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cane-launch.afloatchili33.chatgpt.site'
export default function sitemap() {
  return [{ url: siteUrl, changeFrequency: 'monthly', priority: 1 }]
}
