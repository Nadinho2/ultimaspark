import { readFileSync, readdirSync } from "node:fs";
import { defineConfig } from "vite";
import vinext from "vinext";
import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig({
  define: {
    "process.env.ACADEMY_WORKER": JSON.stringify("1"),
    __PROGRAMME_HTML__: JSON.stringify(readFileSync("public/original-programme/index.html", "utf8")),
    __PUBLIC_FILES__: JSON.stringify(readdirSync("public")),
  },
  plugins: [
    vinext(),
    cloudflare({
      viteEnvironment: {
        name: "rsc",
        childEnvironments: ["ssr"],
      },
    }),
  ],
});
