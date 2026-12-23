import type { NextConfig } from "next";

// Cache no servidor fica desligado enquanto todos os dados vêm de fixtures no
// navegador. Reavaliar quando o contrato OpenAPI estiver publicado.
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
