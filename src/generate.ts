/**
 * CLI: writes the dataset to ./data. Run with `npm run generate`.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDataset, DEFAULT_SEED } from "./build.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dataset = buildDataset(DEFAULT_SEED);

const write = (relativePath: string, value: unknown): void => {
  const path = join(root, "data", relativePath);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
  console.log(`wrote data/${relativePath}`);
};

write("accounts.json", dataset.accounts);
write("bronze/support_tickets.json", dataset.supportTickets);
write("bronze/sales_calls.json", dataset.salesCalls);
write("bronze/internal_discussions.json", dataset.internalThreads);
write("ground_truth.json", dataset.groundTruth);
write("manifest.json", {
  seed: DEFAULT_SEED,
  counts: {
    accounts: dataset.accounts.length,
    support_tickets: dataset.supportTickets.length,
    sales_calls: dataset.salesCalls.length,
    internal_discussions: dataset.internalThreads.length,
    ground_truth_conversations: dataset.groundTruth.length,
  },
});
