import { siteDescription, siteName, siteTitle } from "../lib/site";

export default function manifest() {
  return {
    name: siteTitle,
    short_name: siteName,
    description: siteDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#194E16",
    theme_color: "#194E16",
    icons: [
      {
        src: "/icon.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
