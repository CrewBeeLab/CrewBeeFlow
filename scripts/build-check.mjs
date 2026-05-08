import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const roots = ["apps", "packages"];
const tsFiles = roots.flatMap((root) => walk(join(process.cwd(), root)).filter((file) => file.endsWith(".ts")));

for (const file of tsFiles) {
  const source = readFileSync(file, "utf8");
  if (source.includes(" as any") || source.includes("@ts-ignore") || source.includes("@ts-expect-error")) {
    console.error(`Forbidden TypeScript escape hatch in ${file}`);
    process.exit(1);
  }
}

for (const file of walk(join(process.cwd(), "examples")).filter((item) => item.endsWith(".json"))) {
  JSON.parse(readFileSync(file, "utf8"));
}

console.log(`build-check: ok (${tsFiles.length} TypeScript files inspected)`);

function walk(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const fullPath = join(dir, entry);
    return statSync(fullPath).isDirectory() ? walk(fullPath) : [fullPath];
  });
}
