import { readFile } from "fs/promises";
import path from "path";

/** The original sales site, served unchanged apart from a base path so its files load. */
export async function GET() {
  const html = await readFile(path.join(process.cwd(), "public/original-programme/index.html"), "utf8");
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
    },
  });
}
