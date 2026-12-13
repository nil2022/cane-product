export const siteUrl =
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://cane-product.vercel.app");

export const siteName = "Cane.";
export const siteTitle = "Cane. — Fresh Sugarcane Juice | Sweet by Nature";
export const siteDescription =
  "Freshly pressed sugarcane juice, ₹49 per 200 ml introductory price. Natural, crisp, and sweet by nature—made for everyday refreshment, cafés, and events.";
