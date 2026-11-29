/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  images: { unoptimized: true },
  // PREVIEW=1 builds with relative asset paths so the export can be opened from any folder.
  assetPrefix: process.env.PREVIEW ? '.' : undefined,
};
export default nextConfig;
