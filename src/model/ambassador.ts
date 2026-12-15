/* ══ AN AMBASSADOR'S LINK SKIPS THE WAITLIST (Sam, 15 Dec 2026) ═══════════════
   Sam told the ambassadors that anyone who subscribes with their custom link
   skips the waitlist. Their links are tags on the main page
   (?utm_source=ambassador&…&utm_content=<name>), and the main page is the
   waitlist. So a visit to it with that tag opens /claim with the claim link's
   code, as if the ambassador had shared that, with every tag kept: the name
   is how the sale is counted as theirs.

   Run before the app starts (main.tsx), so it is one page view, with the
   tags, and the waitlist never flashes first. Only while /claim is selling:
   after the offer's end, or with no seats, the links open the main page. */

import { AMBASSADOR_CLAIM_LINK, roundFull, waitlistSaleOn } from "./claim";

export function openAmbassadorLink(): void {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  const { pathname, search, hash } = window.location;
  if (pathname.replace(/\/$/, "") !== base) return;
  const params = new URLSearchParams(search);
  if (params.get("utm_source")?.trim().toLowerCase() !== "ambassador") return;
  if (!waitlistSaleOn() || roundFull()) return;
  params.set("claim", AMBASSADOR_CLAIM_LINK);
  window.history.replaceState(window.history.state, "", `${base}/claim?${params}${hash}`);
}

/* WHOSE LINK IT IS, said on /claim (Sam, 15 Dec 2026: "it should say you're
   using [name]'s link"). Only names listed here are shown: the address can
   hold any words, and the page must not repeat them. Add a new ambassador's
   utm_content here; until then theirs reads "an ambassador's link". */
const AMBASSADORS: Readonly<Record<string, string>> = {
  adrianna: "Adrianna",
  ben: "Ben",
  ellie: "Ellie",
  grace: "Grace",
  haiden: "Haiden",
  hayley: "Hayley",
  ron: "Ron",
  violet: "Violet",
  zoe: "Zoe",
};
const KEPT = "tp_ambassador_v1";

/** "You're using Grace's link", or null when no ambassador sent them. Kept
 *  for the tab, as the claim link is; another tagged link replaces it. */
export function ambassadorLine(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const source = params.get("utm_source")?.trim().toLowerCase();
  let who: string | null = null;
  try {
    if (source) {
      who = source === "ambassador" ? (params.get("utm_content") ?? "").trim().toLowerCase() : null;
      if (who === null) sessionStorage.removeItem(KEPT);
      else sessionStorage.setItem(KEPT, who);
    } else who = sessionStorage.getItem(KEPT);
  } catch {
    /* Private mode: the address still says it (who is set before storage). */
  }
  if (who === null) return null;
  const name = Object.prototype.hasOwnProperty.call(AMBASSADORS, who) ? AMBASSADORS[who] : null;
  return name ? `You’re using ${name}’s link` : "You’re using an ambassador’s link";
}
