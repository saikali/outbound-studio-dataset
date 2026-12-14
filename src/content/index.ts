import { calls } from "./calls.js";
import { discussions } from "./discussions.js";
import { noiseTickets } from "./noise.js";
import { platformTickets } from "./tickets-platform.js";
import { productTickets } from "./tickets-product.js";
import { shortTickets } from "./tickets-short.js";
import type { Seed } from "./types.js";

/** Every hand-written conversation, in authoring order. */
export const allSeeds: readonly Seed[] = [
  ...productTickets,
  ...platformTickets,
  ...shortTickets,
  ...noiseTickets,
  ...calls,
  ...discussions,
];
