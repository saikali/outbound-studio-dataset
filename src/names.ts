/**
 * Invented name parts. Company names are combinations of generic words on the
 * reserved ".example" domain, so they can't point at a real business.
 */
import type { Language } from "./schema.js";

export const FIRST_NAMES: Record<Language, readonly string[]> = {
  en: [
    "Olivia",
    "James",
    "Priya",
    "Daniel",
    "Grace",
    "Samuel",
    "Chloe",
    "Ethan",
    "Amara",
    "Leo",
    "Hannah",
    "Noah",
    "Zoe",
    "Ryan",
    "Maya",
    "Owen",
  ],
  fr: [
    "Camille",
    "Julien",
    "Manon",
    "Hugo",
    "Léa",
    "Antoine",
    "Inès",
    "Thomas",
    "Sarah",
    "Nicolas",
  ],
  nl: ["Sanne", "Daan", "Lotte", "Bram", "Femke", "Joris", "Eva", "Wouter", "Lieke", "Pieter"],
  de: ["Lena", "Felix", "Anna", "Lukas", "Mia", "Jonas", "Sophie", "Tobias", "Laura", "Max"],
  es: ["Lucía", "Pablo", "Carmen", "Javier", "Elena", "Diego", "Marta", "Álvaro"],
};

export const LAST_NAMES: Record<Language, readonly string[]> = {
  en: [
    "Hartley",
    "Mensah",
    "Patel",
    "Brooks",
    "Okafor",
    "Lindqvist",
    "Reyes",
    "Carter",
    "Doyle",
    "Nakamura",
    "Fischer",
    "Hughes",
    "Adeyemi",
    "Walsh",
  ],
  fr: ["Lambert", "Moreau", "Girard", "Fontaine", "Rousseau", "Dubois", "Mercier", "Chevalier"],
  nl: ["Janssens", "de Vries", "Peeters", "Bakker", "Maes", "Visser", "Claes", "Mulder"],
  de: ["Becker", "Wagner", "Hofmann", "Schulz", "Krüger", "Neumann", "Brandt", "Vogel"],
  es: ["García", "Romero", "Navarro", "Torres", "Ortega", "Molina", "Delgado"],
};

export const COMPANY_PREFIXES = [
  "Amber",
  "Birch",
  "Brightfold",
  "Cobalt",
  "Copperline",
  "Driftwood",
  "Elmstone",
  "Fernhill",
  "Granite",
  "Harbor",
  "Ivory",
  "Juniper",
  "Keystone",
  "Lanternfly",
  "Maplewood",
  "Northgate",
  "Oakridge",
  "Pebble",
  "Quarry",
  "Redwing",
  "Saltmarsh",
  "Tidewater",
  "Umber",
  "Velvet",
  "Willow",
  "Yarrow",
  "Zephyr",
  "Bluefin",
  "Cinder",
  "Duskwood",
  "Everfield",
  "Foxglove",
  "Goldcrest",
  "Heron",
  "Ironbark",
  "Kestrel",
] as const;

export const COMPANY_SUFFIXES = [
  "Analytics",
  "Labs",
  "Logistics",
  "Consulting",
  "Software",
  "Health",
  "Robotics",
  "Studio",
  "Partners",
  "Systems",
  "Finance",
  "Energy",
  "Foods",
  "Legal",
  "Recruiting",
  "Security",
  "Learning",
  "Manufacturing",
] as const;

/** Support agents. Marta and Jonas are named in two tickets, so they must stay in this list. */
export const SUPPORT_AGENTS = ["Marta", "Jonas", "Ines", "Tom", "Leila"] as const;

export const SALES_REPS = [
  "Aisha Benali",
  "Kevin Dumont",
  "Ruth Verbeke",
  "Marco Silva",
  "Nadia Peeters",
] as const;

/** Internal team-chat members (Slack-style user ids are derived from the index). */
export const INTERNAL_MEMBERS = [
  "Aisha Benali",
  "Kevin Dumont",
  "Ruth Verbeke",
  "Marta",
  "Jonas",
  "Ines",
  "Sven Aerts",
  "Chiara Rossi",
] as const;
