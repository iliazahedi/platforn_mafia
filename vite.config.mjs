import { readFileSync } from "node:fs";
import { defineConfig } from "vite";
// The root index is also the portable build. Serve the editable template during development.
export default defineConfig({
  plugins: [
    {
      name: "shadow-source",
      transformIndexHtml: {
        order: "pre",
        handler(html, ctx) {
          return ctx.filename.endsWith("index.html")
            ? readFileSync(new URL("./app.html", import.meta.url), "utf8")
            : html;
        },
      },
    },
  ],
});
