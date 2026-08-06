/** @type {import('next').NextConfig} */

// Private-preview static export.
//
// deploy_website hosts the bundle under a nested proxy path, so the export must
// not reference absolute `/_next/...` or `/brand/...` URLs. `assetPrefix: "."`
// makes Next emit `./_next/...` for every framework asset (including the webpack
// runtime's chunk publicPath); `scripts/relativize-export.mjs` then rewrites the
// handful of hand-authored `/brand/...` and `/icon...` references that Next does
// not own. `trailingSlash` is deliberately off so every HTML file sits at the
// export root and relative paths have a single, predictable depth.
const staticExport = Boolean(process.env.STATIC_EXPORT);

const nextConfig = {
  reactStrictMode: true,
  ...(staticExport
    ? {
        output: "export",
        images: { unoptimized: true },
        assetPrefix: ".",
      }
    : {}),
};
export default nextConfig;
