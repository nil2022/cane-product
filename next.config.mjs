/** @type {import('next').NextConfig} */
const nextConfig = {
  // Keep hot-reload output separate from production builds.
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  poweredByHeader: false,
}

export default nextConfig
