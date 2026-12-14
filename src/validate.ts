/**
 * CLI: validates the files in ./data against the schemas and reference lists,
 * and checks they match a fresh build. Exits with code 1 on any problem.
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataset, type Dataset } from "./build.js";
import { checkDataset, checkSeeds } from "./checks.js";
import { allSeeds } from "./content/index.js";

const dataDir = join(dirname(fileURLToPath(import.meta.url)), "..", "data");
const read = (file: string): unknown => JSON.parse(readFileSync(join(dataDir, file), "utf8"));

const onDisk = {
  accounts: read("accounts.json"),
  supportTickets: read("bronze/support_tickets.json"),
  salesCalls: read("bronze/sales_calls.json"),
  internalThreads: read("bronze/internal_discussions.json"),
  groundTruth: read("ground_truth.json"),
} as Dataset;

const problems = [...checkSeeds(allSeeds), ...checkDataset(onDisk)];
if (JSON.stringify(buildDataset()) !== JSON.stringify(onDisk)) {
  problems.push("data/ is out of date: run `npm run generate`");
}

if (problems.length > 0) {
  console.error(`${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log("Dataset is valid and up to date.");
