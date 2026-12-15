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
