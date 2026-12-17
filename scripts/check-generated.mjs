/**
 * npm run check:generated -- <file.html …>
 * Checks pieces an agent generated with Membrane against the repository's
 * own rules and the sandbox contract (docs/composition/generative.md).
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { checkGenerated, loadRules } from "./lib/generated.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: npm run check:generated -- <file.html> [more.html …]");
  process.exit(2);
}

const rules = await loadRules(root);
let failed = 0;
for (const file of files) {
  const errors = checkGenerated(await readFile(path.resolve(file), "utf8"), file, rules);
  if (errors.length) {
    failed += 1;
    console.error(`✗ ${file}`);
    for (const error of errors) console.error(`  - ${error}`);
  } else {
    console.log(`✓ ${file}`);
  }
}
process.exit(failed ? 1 : 0);
