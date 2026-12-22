/** @type {import('next').NextConfig} */
// `NEXT_EXPORT=1` produces the fully static `out/` build used by the
// Capacitor Android shell (`npm run build:static`) and any static host.
// The normal `npm run build` stays a regular Next.js build for Vercel.
const isStaticExport = process.env.NEXT_EXPORT === "1";

const nextConfig = {
  reactStrictMode: true,
  ...(isStaticExport
    ? {
        output: "export",
        trailingSlash: true,
      }
    : {}),
  images: {
    unoptimized: true,
  },
};

module.exports = nextConfig;
