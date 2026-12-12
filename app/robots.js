const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://cane-launch.afloatchili33.chatgpt.site'
export default function robots() {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${siteUrl}/sitemap.xml` }
}
