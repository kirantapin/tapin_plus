import { supabase } from "../supabase";
import { VIP_ENDS_MS } from "./groups";
/* ══ CLAIMING A SEAT FROM THE WAITLIST (Sam, 19 Nov 2026) ══════════════════
   "when it does open up, they have 48 hours to claim it before their seat
   is no longer available ... a page where they can claim their seat, there'd
   be a login, then when they sign in they'd see the landing page but the
   header would be a countdown to when their seat closes."

   The invite is written by the backend, never the page: when Sam opens N
   seats, the next N on the list get `app_metadata.plus_invite` = { opened_at,
   ends_at } (ISO) and a text with plus.tapin.app/claim. app_metadata is the
   part of the account only the server can write, so a student can't hand
   themselves a seat. A seat left unclaimed past ends_at goes to the back of
   the line (Sam, 19 Nov 2026); the backend does that when it next opens seats. */

export const CLAIM_HOURS = 48;

export type SeatInvite = { openedMs: number; endsMs: number };

/** The invite on the account, if there is one (open or ended). */
export function readInvite(meta: Record<string, unknown> | undefined | null): SeatInvite | null {
  const raw = meta?.plus_invite;
  if (!raw || typeof raw !== "object") return null;
  const inv = raw as Record<string, unknown>;
  const ends = typeof inv.ends_at === "string" ? Date.parse(inv.ends_at) : NaN;
  if (!Number.isFinite(ends)) return null;
  const opened = typeof inv.opened_at === "string" ? Date.parse(inv.opened_at) : NaN;
  return { openedMs: Number.isFinite(opened) ? opened : ends - CLAIM_HOURS * 3_600_000, endsMs: ends };
}

/* ?claimv=out|listed|back|none|sale|open|claimed|ended shows each state of /claim
   without an account, on the live site too (Sam, 19 Nov 2026: "can I preview
   the experience of signing in when my spot hasn't opened up yet, vs when it
   has, and what it looks like after i've claimed it?"). A preview never
   reaches the checkout: its Sign in goes to the open seat and its Claim to
   the claimed moment, so nobody can buy their way past the waitlist with it. */
export type ClaimPreview = "out" | "open" | "sale" | "claimed" | "ended" | "listed" | "back" | "none";
const PREVIEWS: ReadonlyArray<ClaimPreview> = ["out", "listed", "back", "none", "sale", "open", "claimed", "ended"];
export function claimPreview(): ClaimPreview | null {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("claimv");
  return PREVIEWS.find((p) => p === v) ?? null;
}

/* ══ THE WAITLIST'S BLACK FRIDAY PRICE (Sam, 25 Nov 2026: "let's get a BFCM
   offer going for those who are on our waitlist. It'd be $4.99 for life,
   ending on Tuesday after cyber monday. I'd like this to be just for our
   waitlisted people"; "Then we'll get a text going") ════════════════════════
   THE CLOSE MOVED (Sam, 27 Nov 2026): 11:59pm Eastern on Friday 27 November,
   the night of the "last day" text, not Tuesday 1 December. Until then,
   everyone already on the list had an open seat on /claim, the link in the
   text, at $4.99 a month for life: the public policy 2220e5ff ($3 off
   $7.99, forever; the parents' rate), applied on /claim alone (model/
   pagePolicy.ts). Past the close /claim never applies it, and a tab left
   open drops it at the close (the kept policy carries this end).

   The backend doesn't check the list (the policy is public, and it is also
   the parents' special, The Burg's and Coffeeholics' for-life price and the
   Tapin texts rate), so the gate is the page's, as it is for /vip. Ending
   the policy itself would end those too. */
export const WAITLIST_SALE_POLICY = "2220e5ff-12b4-422b-9c18-36be156d4021";
export const WAITLIST_SALE_ENDS = (() => {
  const end = Date.UTC(2026, 10, 28, 4, 59, 0); // Fri 27 Nov, 11:59pm EST
  /* Local dev: ?wsends=<ISO> moves the end, to see it close. */
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const q = Date.parse(new URLSearchParams(window.location.search).get("wsends") ?? "");
    if (Number.isFinite(q)) return q;
  }
  return end;
})();

export const waitlistSaleOn = (): boolean => Date.now() < WAITLIST_SALE_ENDS;

/* ══ BACK OF THE LINE (Sam, 27 Nov 2026: anyone on the list who didn't buy
   by the close goes to the back of the line) ═══════════════════════════════
   Everyone on the list before the close who isn't a member is back in line
   from the close. The page works it out from the join time alone, so it is
   right before the backend writes anything; the backend's mark
   (user_metadata.waitlist_requeued_at, written once by Kiran, see the PR)
   is what the line's order reads: coalesce(waitlist_requeued_at,
   waitlist_at). A later mark (an invite that ran out) wins the same way. */
/* Black Friday for existing Tapin users (Sam, 29 Nov 2026): /vip sells to
   anyone who signs in until its end, and /claim points there till then. */
export const skipSaleOn = (now = Date.now()): boolean => now < VIP_ENDS_MS;

export const REQUEUED_AT = "waitlist_requeued_at";

/** When this account went back in line, or null if it hasn't. Members are
 *  never asked (they're past the line). */
export function backInLine(meta: Record<string, unknown> | undefined | null): number | null {
  const kept = typeof meta?.[REQUEUED_AT] === "string" ? Date.parse(meta[REQUEUED_AT] as string) : NaN;
  if (Number.isFinite(kept)) return kept;
  if (waitlistSaleOn() || typeof meta?.waitlist_at !== "string") return null;
  const joined = Date.parse(meta.waitlist_at);
  /* One with no readable time was written before the time was kept. */
  return !Number.isFinite(joined) || joined < WAITLIST_SALE_ENDS ? WAITLIST_SALE_ENDS : null;
}

/* What a student back in line reads: three takes for Sam (?backv=a|b|c on
   /claim, a by default). Plain, and nothing that isn't so: the close, the
   line, the text, the 48 hours. */
export type BackCopy = { title: string; lede: string };
export const BACK_COPY: Record<"a" | "b" | "c", BackCopy> = {
  a: {
    title: "You’re back on the waitlist.",
    lede: `The Black Friday offer closed at 11:59pm on Friday, November 27, and your place moved to the back of the line. We’ll text you when your seat opens, and you’ll have ${CLAIM_HOURS} hours to claim it.`,
  },
  b: {
    title: "The Black Friday offer has ended.",
    lede: `You’re still on the waitlist, now at the back of the line. We’ll text you when your seat opens, and you’ll have ${CLAIM_HOURS} hours to claim it.`,
  },
  c: {
    title: "You’re back in line.",
    lede: `The Black Friday window closed Friday night. We’ll text you when your next seat opens, with ${CLAIM_HOURS} hours to claim it.`,
  },
};
export function backCopy(): BackCopy {
  const v = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("backv");
  return v === "b" || v === "c" ? BACK_COPY[v] : BACK_COPY.a;
}

/* A purchase from the sale, so the page plays the claimed moment rather
   than sending a new member straight to /in (a seat from the list has no
   plus_invite on the account). */
const SALE_KEY = "tp_claim_sale_v1";
export const markSaleClaim = () => {
  try {
    sessionStorage.setItem(SALE_KEY, "1");
  } catch {
    /* Private mode: they land on /in, which is fine. */
  }
};
export const saleClaimHere = (): boolean => {
  try {
    return sessionStorage.getItem(SALE_KEY) === "1";
  } catch {
    return false;
  }
};

/* ══ 48 HOURS EACH (Sam, 25 Nov 2026: "I think we still make the window 48
   hours even though the promo ends on Tuesday") ═══════════════════════════
   Each person's Black Friday seat is held for CLAIM_HOURS from the first
   time they open /claim signed in, never past the sale's end. The start is
   kept on their own account (user_metadata.bfcm_seat_at, the way the
   waitlist join is), and on this phone as a fallback; it doesn't have to be
   airtight (Sam). Past it: their time ran out, back on the waitlist. */
const SEAT_KEY = (uid: string) => `tp_bfcm_seat_v1_${uid}`;

/** When this account's sale seat opened, if it has. */
export function saleSeatStart(uid: string, meta: Record<string, unknown> | undefined | null): number | null {
  const fromMeta = typeof meta?.bfcm_seat_at === "string" ? Date.parse(meta.bfcm_seat_at) : NaN;
  if (Number.isFinite(fromMeta)) return fromMeta;
  try {
    const kept = Number(localStorage.getItem(SEAT_KEY(uid)));
    if (kept > 0) return kept;
  } catch {
    /* Private mode: no fallback. */
  }
  return null;
}

/** Opens it now: on this phone at once, on the account in the background. */
export function openSaleSeat(uid: string): number {
  const now = Date.now();
  try {
    localStorage.setItem(SEAT_KEY(uid), String(now));
  } catch {
    /* Private mode: the account keeps it. */
  }
  void supabase.auth.updateUser({ data: { bfcm_seat_at: new Date(now).toISOString() } }).catch(() => undefined);
  return now;
}

/** When the seat stops being held: 48 hours on, or the sale's end. */
export const saleSeatEnds = (startMs: number): number => Math.min(startMs + CLAIM_HOURS * 3_600_000, WAITLIST_SALE_ENDS);
