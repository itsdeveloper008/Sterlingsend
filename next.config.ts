import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

const firebaseAuthHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN;

const nextConfig: NextConfig = {
  // Hide the Next.js "N" badge so design screenshots stay clean.
  devIndicators: false,
  outputFileTracingRoot: import.meta.dirname,
  webpack: (config, { isServer, webpack }) => {
    // pptxgenjs references node: builtins; strip the scheme and stub them out.
    if (!isServer) {
      config.plugins.push(
        new webpack.NormalModuleReplacementPlugin(/^node:/, (resource: {
          request: string;
        }) => {
          resource.request = resource.request.replace(/^node:/, "");
        }),
      );
      config.resolve = config.resolve ?? {};
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        https: false,
        http: false,
        path: false,
        stream: false,
        crypto: false,
        net: false,
        tls: false,
        child_process: false,
        os: false,
        url: false,
        util: false,
        zlib: false,
      };
    }
    return config;
  },
  async redirects() {
    return [
      // One canonical host: www answers 308 to the apex so ranking signals
      // aren't split between the two.
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.sterlingsend.com" }],
        destination: "https://sterlingsend.com/:path*",
        permanent: true,
      },
      // Legacy paths. Temporary (307) so browsers don't cache them forever.
      { source: "/dashboard", destination: "/overview", permanent: false },
      { source: "/dashboard/:path*", destination: "/overview", permanent: false },
      { source: "/customers", destination: "/clients", permanent: false },
      { source: "/customers/:path*", destination: "/clients", permanent: false },
      { source: "/services", destination: "/saved-services", permanent: false },
      { source: "/services/:path*", destination: "/saved-services", permanent: false },
      // No Pricing until a paid plan exists
      { source: "/pricing", destination: "/", permanent: true },
      { source: "/pricing/:path*", destination: "/", permanent: true },
      // Features marketing page retired in Phase 2
      { source: "/features", destination: "/", permanent: true },
      { source: "/features/:path*", destination: "/", permanent: true },
    ];
  },
  async headers() {
    return [
      {
        // Skip the proxied /__/auth helpers: COOP there severs the Google popup
        // from the opener, so Firebase reports the sign-in as cancelled.
        source: "/((?!__/auth/).*)",
        headers: [
          {
            key: "Cross-Origin-Opener-Policy",
            value: "same-origin-allow-popups",
          },
        ],
      },
    ];
  },
  async rewrites() {
    // Proxy Firebase auth helpers onto this origin so Google sign-in can use
    // first-party storage (required in Chrome after 3P cookie partitioning).
    // @see https://firebase.google.com/docs/auth/web/redirect-best-practices
    if (!firebaseAuthHost) return [];
    return [
      {
        source: "/__/auth/:path*",
        destination: `https://${firebaseAuthHost}/__/auth/:path*`,
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
