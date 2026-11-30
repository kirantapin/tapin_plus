import { supabase } from "../supabase";

/* ══ INVITE ONLY: THE WAITLIST (Sam, 17 Nov 2026) ═════════════════════════
   "Tapin Plus is now invite only ... the only way to get in is join the
   waitlist." Every student page (/, the place pages, the group pages, /vip)
   stops selling and takes a number for the list instead. /parents keeps
   selling: a parent's gift is the one open door, and it's also an invite.

   THE SWITCH. `WAITLIST = false` puts every page back exactly as it was
   (the selling page is untouched underneath), so rolling back is this one
   line. ?open on local dev shows the selling page beside it.

   THE WORDS. "Invite only", never "sold out": the spots counter was ours to
   set, so "sold out" would be a claim we can't stand behind. Invite only is
   true the moment the switch is on, because nobody can buy without one.

   THE WAY IN. An invite is a promo link (?l=, model/link.ts) Sam or Kiran
   texts to people on the list; a page whose price came from a link that
   isn't the page's own (a group page puts its own link in the address)
   sells as before. An ended link falls back to the waitlist. */
export const WAITLIST = true;

/* ?wlpreview walks the waitlist sheet on the live site without joining
   anyone (Sam, 19 Nov 2026: "can i preview ... the waitlist thing"): the
   page shows as a visitor sees it, Continue goes to the code screen without
   sending a text, and any six digits end on "You're on the list". Nothing
   is written and no text is sent (shell/PlusCheckout.tsx). */
export const waitlistPreview = (): boolean =>
  typeof window !== "undefined" && new URLSearchParams(window.location.search).has("wlpreview");

export const waitlistOn = (): boolean => {
  if (!WAITLIST) return false;
  if (import.meta.env.DEV && typeof window !== "undefined" && new URLSearchParams(window.location.search).has("open")) return false;
  return true;
};

/** On the list already: what the join below wrote on the account. */
export const onWaitlist = (meta: Record<string, unknown> | undefined | null): boolean =>
  !!meta && typeof meta.waitlist_at === "string";

/* ══ A TOWN'S OWN LIST (Sam, 30 Nov 2026: "let's get tapin plus reno going
   now, plus.tapin.app/reno") ═══════════════════════════════════════════════
   Plus isn't in Reno yet (no Reno place has a Plus perk; the one Tapin Plus
   bundle covers Blacksburg), so /reno takes names for a Reno list. It's kept
   on its own key, `waitlist_<town>_at`, never `waitlist_at`: that one is the
   Blacksburg line, which /claim, the seat invites and the sale texts all
   read, so a Reno student must never be counted in it or texted a Blacksburg
   seat. Kiran's query for the Reno list: auth users with
   raw_user_meta_data ? 'waitlist_reno_at', first come first served. */
export type WaitlistTown = "reno";
export const TOWN_NAMES: Record<WaitlistTown, string> = { reno: "Reno" };
const townKey = (town: WaitlistTown) => `waitlist_${town}_at`;
export const onTownWaitlist = (meta: Record<string, unknown> | undefined | null, town: WaitlistTown): boolean =>
  !!meta && typeof meta[townKey(town)] === "string";

/* This visit's join, so the page says "You're on the list" straight away,
   before the session's metadata refreshes. */
const KEY = "tp_plus_waitlist_v1";
const keyFor = (town?: WaitlistTown) => (town ? `${KEY}_${town}` : KEY);
export const joinedThisVisit = (town?: WaitlistTown): boolean => {
  try {
    return sessionStorage.getItem(keyFor(town)) === "1";
  } catch {
    return false;
  }
};

/** Puts the signed-in student on the list: written on their own account, so
 *  the list is every auth user with `waitlist_at` (Kiran can query it), first
 *  come first served by that time. Joining is asking to be texted when a spot
 *  opens, and the join sheet says so before the number, so the texts consent
 *  is recorded with it. Resolves to an error string, or null. */
export type JoinFailure = { message: string; reason: "timeout" | "auth" | "network" };
/* A join that never answers fails after this long (17 Nov 2026: neither
   plus_waitlist_joined nor plus_waitlist_failed had ever fired, so a hang
   would have been invisible; now it reports itself). */
const JOIN_TIMEOUT_MS = 15_000;
export async function joinWaitlist(where: string, page: string, town?: WaitlistTown): Promise<JoinFailure | null> {
  try {
    const now = new Date().toISOString();
    const timeout = new Promise<"timeout">((resolve) => window.setTimeout(() => resolve("timeout"), JOIN_TIMEOUT_MS));
    const result = await Promise.race([
      supabase.auth.updateUser({
        data: town
          ? { [townKey(town)]: now, [`waitlist_${town}_where`]: where, marketing_opt_in: true, marketing_opt_in_at: now }
          : { waitlist_at: now, waitlist_where: where, waitlist_page: page, marketing_opt_in: true, marketing_opt_in_at: now },
      }),
      timeout,
    ]);
    if (result === "timeout") return { message: "We couldn’t add you just now. Try again in a moment.", reason: "timeout" };
    if (result.error) return { message: "We couldn’t add you just now. Try again in a moment.", reason: "auth" };
    try {
      sessionStorage.setItem(keyFor(town), "1");
    } catch {
      /* Private mode: the account still has it. */
    }
    return null;
  } catch {
    return { message: "We could not reach the network. Check your connection and try again.", reason: "network" };
  }
}

/* Whether the page on screen is taking waitlist joins, set by PlusHome each
   render (as model/priceGate.ts does for the price), so the pop-ups over it
   (a place, the walkthrough) say Join the waitlist and drop the price. */
let pageWaits = false;
export const setWaitlistPage = (on: boolean) => {
  pageWaits = on;
};
export const waitlistPage = (): boolean => pageWaits;
export const WAITLIST_CTA = "Join the waitlist";

/* How many students are on the waitlist, shown on the card and the dock
   (Sam, 17 Nov 2026: "13 is real"). The REAL count only: update it from
   Kiran's query (auth.users with waitlist_at) when it changes, never by a
   schedule. A made-up count of people would be fake social proof. */
export const WAITLIST_COUNT: number = 13;
/* Shown only once it's big enough to be proof (Sam, 17 Nov 2026: "is it best
   to show or hide wait list count? ... use your best judgement"). A small
   count says few people want in, the opposite of the point, and the page
   already says 500+ students are in. Long waitlists that show a number
   (Robinhood's, Superhuman's) show a big one. Under 100 the line is null. */
export const WAITLIST_COUNT_SHOWN_FROM = 100;
export const waitlistCountLine = (): string | null =>
  WAITLIST_COUNT >= WAITLIST_COUNT_SHOWN_FROM ? `${WAITLIST_COUNT} students on the waitlist` : null;
