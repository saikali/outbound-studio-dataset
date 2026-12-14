/** Loads and validates the reference lists (company, product areas, topics). */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { CompanySchema, ProductAreaSchema, TopicSchema } from "./schema.js";

const referenceDir = join(dirname(fileURLToPath(import.meta.url)), "..", "reference");

const load = <T extends z.ZodTypeAny>(file: string, schema: T): z.infer<T> =>
  schema.parse(JSON.parse(readFileSync(join(referenceDir, file), "utf8")));

export const company = load("company.json", CompanySchema);
export const productAreas = load("product_areas.json", z.array(ProductAreaSchema));
export const topics = load("topics.json", z.array(TopicSchema));

export const areaIds = new Set(productAreas.map((a) => a.id));
export const topicIds = new Set(topics.map((t) => t.id));
