import fs from "fs";
import path from "path";

/** True when a file exists in /public. Used so missing tutor and ebook art stay placeholders. */
export function publicFileExists(filename: string) {
  return fs.existsSync(path.join(process.cwd(), "public", filename));
}
