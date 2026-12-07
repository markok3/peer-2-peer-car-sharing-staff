import type { NextConfig } from "next";

/**
 * The staff console: a separate Next.js app (its own repo, port 3001), so it can be deployed, scaled and locked down
 * (VPN, IP allow-list) apart from the renter and host app. It talks only to the API's staff endpoints and to the
 * Keycloak realm `staff`.
 */
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
