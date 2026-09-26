import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { defineConfig, type Plugin } from "vite";

const pkg = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8")) as { version: string };

/** Generates dist/sw.js with a precache list of every emitted file and a cache version = hash of their contents. */
function serviceWorker(): Plugin {
  return {
    name: "presec-sw",
    apply: "build",
    generateBundle(_opts, bundle) {
      const files = Object.keys(bundle).filter((f) => !f.endsWith(".map") && !f.endsWith(".woff") && f !== "sw.js").sort();
      const hash = createHash("sha256");
      for (const f of files) { const item = bundle[f]; hash.update(f); hash.update(item.type === "chunk" ? item.code : typeof item.source === "string" ? item.source : Buffer.from(item.source)); }
      const publicFiles = ["manifest.webmanifest", "icons/icon.svg", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/apple-touch-icon.png"];
      for (const f of publicFiles) hash.update(readFileSync(new URL(`./public/${f}`, import.meta.url)));
      const precache = ["/", "/index.html", ...files.filter((f) => f !== "index.html").map((f) => "/" + f), ...publicFiles.map((f) => "/" + f)];
      const version = hash.digest("hex").slice(0, 12);
      const src = readFileSync(new URL("./sw.template.js", import.meta.url), "utf8").replace("__VERSION__", version).replace("__PRECACHE__", JSON.stringify(precache, null, 0));
      this.emitFile({ type: "asset", fileName: "sw.js", source: src });
    },
  };
}

/** Serve the production security headers from vercel.json in `vite preview` too, so e2e tests run under the real CSP. */
const vercel = JSON.parse(readFileSync(new URL("./vercel.json", import.meta.url), "utf8")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
const previewHeaders = Object.fromEntries(vercel.headers.find((x) => x.source === "/(.*)")!.headers.map((x) => [x.key, x.value]));

export default defineConfig({
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: { target: "es2022", sourcemap: false, assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
  plugins: [serviceWorker()],
  preview: { port: 4173, strictPort: true, headers: previewHeaders },
});
