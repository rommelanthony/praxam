/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The entry guide and planner became one Pathway Planner at /pathway (Dec 2026).
  async redirects() {
    return [
      { source: '/guide/planner', destination: '/pathway?view=plan', permanent: true },
      { source: '/guide', destination: '/pathway', permanent: true },
      { source: '/guide/:path*', destination: '/pathway/:path*', permanent: true },
    ];
  },
};

export default nextConfig;
