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
/* REOPENED FOR THE WAITLIST (Sam, 2 Dec 2026: "these numbers can
   still get Tapin at the black friday rate, but they have 24 hours to claim
   it before it goes away"; "we can do the waitlist sale, the $4.99 for life
   yeah"). One end for everyone, so the page and the text agree; the 48 hours
   each are not used. Only accounts on the list when it reopened (WAITLIST_
   CUTOFF), told apart by their own waitlist_at once they sign in: nobody is
   named here, and the page is the only gate (the policy is public). */
export const WAITLIST_CUTOFF = Date.UTC(2026, 11, 2, 19, 0, 0); // Wed 2 Dec, 2pm EST
export const WAITLIST_SALE_ENDS = (() => {
  /* Reopened on the evening of 3 Dec, after the 3pm close (Sam, 3 Dec 2026:
     "end of year"). */
  const end = Date.UTC(2027, 0, 1, 4, 59, 0); // Thu 31 Dec, 11:59pm EST
  /* Local dev: ?wsends=<ISO> moves the end, to see it close. */
  if (import.meta.env.DEV && typeof window !== "undefined") {
    const q = Date.parse(new URLSearchParams(window.location.search).get("wsends") ?? "");
    if (Number.isFinite(q)) return q;
  }
  return end;
})();
export const WAITLIST_SALE_ENDS_TEXT = "11:59pm Eastern on Thursday, December 31";
/** The countdown bar's full length: the reopening to the end. */
export const WAITLIST_SALE_HOURS = 28 * 24;
/* Sam, 2 Dec 2026: "let's not have it be the black friday offer, it'd just be
   you're off the waitlist, and the offer is $4.99 for life discoutned from
   $7.99". Then (4 Dec 2026): "the $4.99 deal should be discounted from
   $14.99/month which is what it'll go up to beginning of 2027". The page
   says when, so the struck price reads as the coming price, not a past one
   (WAITLIST_SALE_WAS_WHEN). */
/* Sam, 7 Dec 2026: "we can call this the end of year special for tapin
   plus, discounted from $8.99", and Plus goes to $8.99 in January (not
   $14.99). Today's bundle is $7.99 with 2220e5ff $3 off: when Kiran raises
   it to $8.99, the policy must become $4 off the same moment, or for-life
   members are billed $5.99. */
export const WAITLIST_SALE_NAME = "End of year special";
export const WAITLIST_SALE_PRICE = "$4.99";
export const WAITLIST_SALE_WAS = "$8.99";
/** The same, as a number: what the checkout strikes for this offer
 *  (Sam, 8 Dec 2026: "the pop up modal on the claim page should be
 *  discouting from 8.99"). */
export const WAITLIST_SALE_WAS_USD = 8.99;
export const WAITLIST_SALE_WAS_WHEN = "Plus goes up to $8.99 a month in January.";
/* Seats in this round (Sam, 2 Dec 2026: "we have 25 spots, 14 seats are left
   out of the 25"). The 11 taken were sold off the site, so the checkout and
   analytics don't show them. A count Sam gave, as of 2 Dec: change it by hand
   as seats go (a purchase here lowers it too), never by a schedule. */
export const ROUND_SEATS = 25;
/* Sam, 4 Dec 2026: "let's have the seats chip at 0 for now, and we'll reopen
   in a few days". At 0 the batch is shut: /claim still shows the price, but
   no button, no checkout and no page policy (ClaimSeat.tsx). Reopen by
   putting the seats back. Sam, 7 Dec 2026: "can you have 3 available seats
   instead of 0?" */
export const ROUND_SEATS_LEFT = 3;
export const roundSeatsLine = `${ROUND_SEATS_LEFT} of ${ROUND_SEATS} seats left`;
export const roundFull = (): boolean => ROUND_SEATS_LEFT <= 0;
/** The first close, which the back of the line is counted from. */
export const BLACK_FRIDAY_CLOSE = Date.UTC(2026, 10, 28, 4, 59, 0); // Fri 27 Nov, 11:59pm EST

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

/* ANYONE WITH THE LINK (Sam, 2 Dec 2026: "we can just let anyone with the
   claim link, claim their seat"): the link's code opens the offer, on the
   waitlist or not. Kept for the tab, so signing in or a reload doesn't lose
   it. /claim without the code is as before. */
/* Each code is its own link, with its own 24-hour hold (HOLD_KEY below).
   Sam, 8 Dec 2026: "I need a fresh link that works please": KLjeuuP. The
   first, KTbkFW8 (texted 2 Dec), still works. */
const CLAIM_LINKS: ReadonlyArray<string> = ["KTbkFW8", "KLjeuuP"];
/** What an ambassador's own link opens with (model/ambassador.ts). */
export const AMBASSADOR_CLAIM_LINK = CLAIM_LINKS[1];
const LINK_KEY = "tp_claim_link_v1";
let linkHere: string | null = null;
/** The claim link this tab came by, or null. */
function claimLinkCode(): string | null {
  if (typeof window === "undefined") return null;
  if (linkHere) return linkHere;
  const q = new URLSearchParams(window.location.search).get("claim");
  linkHere = q && CLAIM_LINKS.includes(q) ? q : null;
  try {
    if (linkHere) sessionStorage.setItem(LINK_KEY, linkHere);
    else {
      /* "1" is what the first version kept: that was KTbkFW8. */
      const kept = sessionStorage.getItem(LINK_KEY);
      linkHere = kept === "1" ? CLAIM_LINKS[0] : kept && CLAIM_LINKS.includes(kept) ? kept : null;
    }
  } catch {
    /* Private mode: the address still says it. */
  }
  return linkHere;
}
export const hasClaimLink = (): boolean => claimLinkCode() !== null;

/* SEAT HELD 24 HOURS (Sam, 7 Dec 2026: "the 24 hour countdown should be the
   main one", "The $4.99 offer ends on dec 31st tho", then picked "A, seat
   held 24h"). The claim link holds a seat for 24 hours from the first time
   this browser opened it, never past the offer's end. When it runs out the
   hold is over on this browser: no button, no checkout. The price itself
   still runs to Dec 31. Nothing on the server holds seats, so another
   device or a cleared browser starts a new hold. */
export const SEAT_HOLD_HOURS = 24;
/* One hold per link: the first link keeps the key it always had, so holds
   already running on it are unchanged. */
const holdKey = (): string => {
  const code = claimLinkCode();
  return !code || code === CLAIM_LINKS[0] ? "tp_claim_hold_v1" : `tp_claim_hold_v1_${code}`;
};
let holdStart: number | null = null;
/** When this browser's hold on a seat ends. Starts it on the first call. */
export function seatHoldEnds(now = Date.now()): number {
  if (holdStart === null) {
    try {
      const key = holdKey();
      const kept = Number(localStorage.getItem(key));
      if (Number.isFinite(kept) && kept > 0 && kept <= now) holdStart = kept;
      else {
        holdStart = now;
        localStorage.setItem(key, String(now));
      }
    } catch {
      /* No storage (private mode): the hold lasts this visit. */
      holdStart = now;
    }
  }
  return Math.min(holdStart + SEAT_HOLD_HOURS * 3_600_000, WAITLIST_SALE_ENDS);
}
/** The claim link's hold has run out on this browser. */
export const seatHoldOver = (): boolean => hasClaimLink() && waitlistSaleOn() && !roundFull() && Date.now() >= seatHoldEnds();

/** On the list when the offer reopened: the offer is theirs. */
export function inWaitlistSale(meta: Record<string, unknown> | undefined | null): boolean {
  if (typeof meta?.waitlist_at !== "string") return false;
  const joined = Date.parse(meta.waitlist_at);
  return !Number.isFinite(joined) || joined < WAITLIST_CUTOFF;
}

/** When this account went back in line, or null if it hasn't. Members are
 *  never asked (they're past the line). */
export function backInLine(meta: Record<string, unknown> | undefined | null): number | null {
  const kept = typeof meta?.[REQUEUED_AT] === "string" ? Date.parse(meta[REQUEUED_AT] as string) : NaN;
  if (Number.isFinite(kept)) return kept;
  if (typeof meta?.waitlist_at !== "string") return null;
  const joined = Date.parse(meta.waitlist_at);
  /* One with no readable time was written before the time was kept. */
  return !Number.isFinite(joined) || joined < BLACK_FRIDAY_CLOSE ? BLACK_FRIDAY_CLOSE : null;
}

/* What a student back in line reads: three takes for Sam (?backv=a|b|c on
   /claim; b by default since 2 Dec: no date, no Black Friday). Plain, and nothing that isn't so: the close, the
   line, the text, the 48 hours. */
export type BackCopy = { title: string; lede: string };
export const BACK_COPY: Record<"a" | "b" | "c", BackCopy> = {
  a: {
    title: "You’re back on the waitlist.",
    lede: `The Black Friday offer closed at 11:59pm on Friday, November 27, and your place moved to the back of the line. We’ll text you when your seat opens, and you’ll have ${CLAIM_HOURS} hours to claim it.`,
  },
  b: {
    title: "You’re back on the waitlist.",
    lede: `The offer has ended, and you’re now at the back of the line. We’ll text you when your seat opens, and you’ll have ${CLAIM_HOURS} hours to claim it.`,
  },
  c: {
    title: "You’re back in line.",
    lede: `The Black Friday window closed Friday night. We’ll text you when your next seat opens, with ${CLAIM_HOURS} hours to claim it.`,
  },
};
export function backCopy(): BackCopy {
  const v = typeof window === "undefined" ? null : new URLSearchParams(window.location.search).get("backv");
  return v === "a" || v === "c" ? BACK_COPY[v] : BACK_COPY.b;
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
