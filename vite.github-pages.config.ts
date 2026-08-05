import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const basePath = "/nagoya-family-companion-2026";

function prefixPublicAssets(): Plugin {
  const quotedLocalAsset = /(["'`])\/(?=(?:images|maps|assets|calendar)\/)/g;
  const cssLocalAsset = /url\(\/(?=(?:images|maps|assets)\/)/g;

  return {
    name: "github-pages-public-asset-paths",
    enforce: "pre",
    transform(code, id) {
      if (!id.includes("/app/")) return null;
      const transformed = code
        .replace(quotedLocalAsset, `$1${basePath}/`)
        .replace(cssLocalAsset, `url(${basePath}/`);
      return transformed === code ? null : { code: transformed, map: null };
    },
  };
}

export default defineConfig({
  root: "github-pages",
  publicDir: "../public",
  base: `${basePath}/`,
  plugins: [prefixPublicAssets(), react()],
  define: {
    "process.env.NODE_ENV": JSON.stringify("production"),
    "process.env.NEXT_PUBLIC_GITHUB_PAGES": JSON.stringify("true"),
  },
  build: {
    outDir: "../out",
    emptyOutDir: true,
    sourcemap: false,
  },
});
