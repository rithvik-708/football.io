import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static site: everything dynamic (GitHub API, terminal) runs in the browser.
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};

export default nextConfig;
