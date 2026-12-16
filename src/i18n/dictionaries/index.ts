import type { Locale } from "../config";
import { en, type Dictionary } from "./en";
import { fr } from "./fr";

export type { Dictionary };

// Both ship in the client bundle (a few KB gzipped) so switching is instant
// and needs no network round trip.
export const dictionaries: Record<Locale, Dictionary> = { en, fr };
