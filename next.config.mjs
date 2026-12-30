/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  // MUST equal the GitHub repository name (sonnyagent30-beep/route-demo).
  // If this drifts, Pages returns 200 with a 404 stylesheet: unstyled page.
  basePath: "/route-demo",
  images: { unoptimized: true },
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;
