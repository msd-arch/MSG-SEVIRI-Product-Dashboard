// Set by the GitHub Pages workflow to '/<repo-name>' (project sites are
// served under a subpath); empty locally so `npm run dev`/`build` are unaffected.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Images are served statically from public/msg_products (a junction to the
  // notebook export). No next/image optimization needed — we use plain <img>.
  output: "export",
  basePath,
  assetPrefix: basePath || undefined,
};

export default nextConfig;
