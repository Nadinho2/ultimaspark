import fs from "fs";
import path from "path";

declare const __PUBLIC_FILES__: string[];

/** True when a file exists in /public. Used so missing tutor and ebook art stay placeholders. */
export function publicFileExists(filename: string) {
  if (typeof __PUBLIC_FILES__ !== "undefined") return __PUBLIC_FILES__.includes(filename);
  return fs.existsSync(path.join(process.cwd(), "public", filename));
}
