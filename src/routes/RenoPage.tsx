import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { useEventTracking } from "../context/event_tracking_context";
import { useEndsAt } from "../model/deadline";
import { REFUND_LEAD, refundAnswer, refundIf } from "../model/refundWords";
import { openPlusCheckout } from "../shell/PlusCheckout";
import { useMedia } from "../shell/useMedia";
import { asset } from "../asset";
import { HowPhone } from "./parents_sections";
import { FlatMark } from "./parents_kit";
import "../styles/reno.css";

/* ══ /reno: THE TAPIN PLUS RENO PRESALE (Sam, 30 Nov 2026) ══════════════════
   "it's not a waitlist, it'd be a presale deal. $4.99/month discounted from
   $14.99 a month. Ends Dec 31st 2026. Also the page can look exactly like
   the blacksburg one but with reno brands and colors - same benefits for
   now, we'll rework later."

   The selling home (/vip's layout: the bar with its clock, the collage band,
   the held price card, the places with the three rungs, how it works, the
   questions, the foot), said for Reno: Sam's collage, the collage's navy and
   sun, and Sam's five spots. The Blacksburg-only parts (the students'
   reels and words, Rob's line, the Coffeeholics order phone, the new-places
   row, the founders) aren't here: they'd be Blacksburg people and places.

   THE PRICE. The public policy 2220e5ff ($3 off the $7.99 bundle, for as
   long as you're a member: $4.99 a month), the same one /parents sells,
   named for this page until the presale ends (Thu 31 Dec 2026, 11:59pm
   Pacific); past that the page says it ended and the checkout is the
   ordinary price ($3.99 the first month, then $7.99).

   THE BENEFITS (Sam, 9 Dec 2026: "the $5 credit is weekly the 15% off is
   daily"; "it's $10 for the $5 weekly"): $5 credit every week when you
   spend $10, and 15% off every day, at Rolled Mountain,
   Good Days, Dubs and Dorinda's; a free beer with a purchase, once a day
   ("it's once a day"), 21+, at Lead Dog
   Tap Room; points on everything. No "$5 back" in Reno. Kiran sets them up
   at each place; the questions say they switch on as each spot goes live.

   Photos and logos (30 Nov 2026) came from each place's own site and from
   Tapin's storage: public/reno/<id>.jpg and <id>-logo.jpg. */

const POLICY = "2220e5ff-12b4-422b-9c18-36be156d4021";
/** Thu 31 Dec 2026, 11:59pm in Reno (PST, UTC-8). */
export const RENO_PRESALE_ENDS = Date.UTC(2027, 0, 1, 7, 59, 0);
export const RENO_PRESALE_POLICY = POLICY;
const PRICE = "$4.99";
/* The ordinary price, before and after the presale (Sam, 20 Dec 2026: "Keep
   $7.99" for January; it had said $8.99 since 7 Dec). */
const FIRST = "$3.99";
const WAS = "$7.99";
const CREDIT = 5;
const PERCENT = 15;
/** The spend that unlocks the week's $5 (Sam, 9 Dec 2026). */
const MIN = 10;

/* perk: what Plus gets you there, when it isn't the $5 a week and 15%. */
type RenoPlace = { id: string; name: string; kind: string; bar?: boolean; perk?: string };
const PLACES: RenoPlace[] = [
  { id: "rolledmountaincreamery", name: "Rolled Mountain Creamery", kind: "Rolled ice cream" },
  { id: "gooddayscafe", name: "Good Days Cafe", kind: "Coffee & cafe" },
  { id: "dubsreno", name: "Dubs Sports Lounge", kind: "Sports bar", bar: true },
  /* Sam, 9 Dec 2026: Dorinda's in, Crazy D's out; photo and mark from
     dorindaschocolates.com. */
  { id: "dorindaschocolates", name: "Dorinda’s Chocolates", kind: "Chocolatier" },
  { id: "leaddogbrewing", name: "Lead Dog Tap Room", kind: "Brewery & taproom", bar: true, perk: "Free beer daily with a purchase" },
];
/** The places where Plus is $5 a week and 15% off. */
const CREDIT_PLACES = PLACES.filter((p) => !p.perk);
const PERK_LEAD = PLACES.find((p) => p.perk);
const photo = (id: string) => asset(`/reno/${id}.jpg`);
/* ?v=2: Dorinda's mark was recut to the flower alone (15 Dec 2026); a new address skips old caches. */
const logo = (id: string) => asset(`/reno/${id}-logo.jpg?v=2`);
/** Step 3's logos: the places with the weekly $5 (Lead Dog's is the beer). */
const LOGOS = CREDIT_PLACES.map((p) => ({ id: p.id, logo: logo(p.id) }));
const TOTAL = `$${CREDIT_PLACES.length * CREDIT}`;
/* The town's icon (Sam, 15 Dec 2026: the new set, "also need to make sure it
   works in different contexts, like on the plus.tapin.app site"). */
const TOWN_ICON = asset("/towns/reno.svg");
const PAPER_MARK = asset("/brand/plus-paper-mark.svg");
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const CREDIT_BARS = list(CREDIT_PLACES.filter((p) => p.bar).map((p) => p.name));
const CREDIT_NAMES = list(CREDIT_PLACES.map((p) => p.name));
const SPOTS = ["no", "one", "two", "three", "four", "five", "six"][CREDIT_PLACES.length] ?? `${CREDIT_PLACES.length}`;
/** How it works, step 3 (Sam, 15 Dec 2026: it had said a monthly $5 with no minimum). */
const SAVE_LINE = `$${CREDIT} credit every week at ${SPOTS} spots when you spend $${MIN} there. ${PERCENT}% off your other orders, every day. At Lead Dog, a free beer with a purchase, once a day, 21+.`;

/* While the presale runs, and after: past it nothing here may quote $4.99. */
const faqFor = (on: boolean): { q: string; a: ReactNode }[] => [
  ...(on ? [{
    q: "What’s the presale?",
    a: `Join before December 31 and you pay ${PRICE} a month instead of ${WAS}, for as long as you’re a member. Your benefits switch on at each Reno spot as it goes live on Tapin, and we text you when they do.`,
  }] : []),
  {
    q: "What’s the catch?",
    a: "There isn’t one. Tapin is a handpicked group of Reno places that don’t compete for the same spend but share the same customers. The places fund the perks to reach more people, and Tapin puts the membership fee into promoting them. There’s no marked-up menu. Cancel anytime.",
  },
  { q: "How do I cancel and get a refund?", a: `Cancel anytime in the Tapin app. ${refundAnswer("student")}` },
  {
    q: "How does it work?",
    a: `Get $${CREDIT} every week at each of ${CREDIT_NAMES} when you spend $${MIN} there, and save ${PERCENT}% on your other orders there, every day. At ${PERK_LEAD?.name}, get a free beer with a purchase, once a day (21+). Everything you order earns points.`,
  },
  {
    q: "Are the bars included? How does credit work there?",
    a: `Yes. At ${CREDIT_BARS}, order on Tapin and show your phone; your $${CREDIT} credit and the ${PERCENT}% go on anything but alcohol. At ${PERK_LEAD?.name}, Plus gets you a free beer with a purchase, once a day, 21+ with ID. Everything you order earns points, which you can trade for rewards.`,
  },
  {
    q: "Does my credit roll over? Can I use it with the 15%?",
    a: `No to both. Your $${CREDIT} at each place resets every week, so use it that week. And it’s one per order: credit on one, ${PERCENT}% off on another.`,
  },
  {
    q: "Will my price go up?",
    a: on
      ? `No. Your ${PRICE} a month is locked in for as long as you’re a member, even as more places join. After the presale, new members pay ${FIRST} for the first month, then ${WAS} a month.`
      : `No. After your first month, your ${WAS} a month is locked in for as long as you’re a member, even as more places join.`,
  },
  {
    q: "Is Tapin Plus anywhere else?",
    a: (
      <>
        Yes, in Blacksburg, for Virginia Tech students: <a href="/">plus.tapin.app</a>.
      </>
    ),
  },
];

const LEGAL = [
  { label: "Terms", href: "https://go.tapin.app/terms-and-conditions" },
  { label: "Privacy", href: "https://go.tapin.app/privacy-policy" },
];

const Chevron = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Shield = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6L12 3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="m8.8 12.2 2.2 2.2 4.4-4.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
/* A pint, for Lead Dog's free beer. */
const Pint = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M6.5 5h9l-1.2 14.2a1 1 0 0 1-1 .8H8.7a1 1 0 0 1-1-.8L6.5 5Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M15.3 8.5h1.7a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-2.3M7 9h8.3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const Percent = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="7.5" cy="7.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="16.5" cy="16.5" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.8" />
  </svg>
);
const Star = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8Z" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
  </svg>
);
const Back = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 4.5v3.8h3.8" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Phone = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <rect x="7" y="3" width="10" height="18" rx="2.6" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M10.5 17.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);
const Tag = () => (
  <svg className="tpg-offer-ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1 1 0 0 1 0 1.4l-7.3 7.3a1 1 0 0 1-1.4 0Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    <circle cx="8" cy="8" r="1.4" fill="currentColor" />
  </svg>
);

const pad = (n: number) => String(n).padStart(2, "0");
function leftLine(r: { days: number; hours: number; minutes: number; seconds: number }) {
  return r.days >= 1 ? `${r.days}d ${pad(r.hours)}h ${pad(r.minutes)}m left` : `${r.hours}h ${pad(r.minutes)}m ${pad(r.seconds)}s left`;
}

export default function RenoPage() {
  const { track } = useEventTracking();
  const desk = useMedia("(min-width: 1024px)");
  const left = useEndsAt(RENO_PRESALE_ENDS);
  const rail = useRef<HTMLUListElement | null>(null);
  const railBy = (dir: 1 | -1) => {
    const el = rail.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(".tpa-place");
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 240) + 12), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const on = left !== null;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surface = "tpa";
    const t = document.title;
    document.title = "Tapin Plus Reno";
    return () => {
      delete root.dataset.surface;
      document.title = t;
    };
  }, []);

  const join = (where: string, el?: HTMLElement | null) => {
    track("reno_join_tapped", { where, presale: on });
    openPlusCheckout(`reno_${where}`, el ?? null, { town: "Reno" });
  };
  const cta = (where: string) => (
    <button type="button" className="tpa-cta" onClick={(e) => join(where, e.currentTarget)}>
      Join Tapin Plus
    </button>
  );

  return (
    <div className="tpa tpa-home tps reno">
      <aside className="tpa-wbar tpa-pbar tpg-bar" aria-label={on ? `Reno presale: ${PRICE} a month for life, ends December 31` : "The Reno presale has ended"}>
        <i className="tpa-pbar-dot" aria-hidden="true" />
        {on ? (
          <>
            <span aria-hidden="true" className="tnum tpa-pbar-long">
              <b>Reno presale</b> · {PRICE} a month for life · <span className="tpg-left">{leftLine(left)}</span>
            </span>
            <span aria-hidden="true" className="tnum tpa-pbar-short">
              <b>{PRICE}/mo for life</b> · <span className="tpg-left">{leftLine(left)}</span>
            </span>
          </>
        ) : (
          <>
            <span className="tpa-pbar-long">Tapin Plus is in Reno</span>
            <span className="tpa-pbar-short">Tapin Plus is in Reno</span>
          </>
        )}
      </aside>

      <header className="tpa-band reno-band" data-group="reno" data-hero="r">
        <img className="reno-icon" src={TOWN_ICON} alt="" width={340} height={340} decoding="async" fetchPriority="high" />
        <div className="tpa-band-top">
          <span className="tpa-glass tpa-badge">
            <FlatMark className="tpa-badge-mark" />
            Plus Reno
          </span>
          <Link className="tpa-glass tpa-signin" to="/in" onClick={() => track("reno_members_tapped")}>
            Members
          </Link>
        </div>
        <div className="tpa-band-title">
          <div>
            <h1 className="tpg-h1">One membership for Reno’s best local&nbsp;spots.</h1>
            <p className="wc" data-wc="1" data-ph-show="">
              <b className="tnum">{TOTAL}</b>
              <span>in credit every week</span>
            </p>
            {desk ? null : (
              <div className="tpu-act reno-band-act">
                <button type="button" className="tpa-cta tpa-cta-white" onClick={(e) => join("band", e.currentTarget)}>
                  Join Tapin Plus
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="tpa-sheet">
        {/* The presale's terms under the header, not on it (Sam, 30 Nov 2026:
            "the header is too cluttered. I think the presale note and the
            header description beneath it should be under the header image"). */}
        <section className="tpa-module reno-terms" aria-label="The Reno presale">
          {on ? (
            <>
              <p className="reno-terms-kick">
                <Tag />
                Reno presale
              </p>
              <p className="reno-terms-price tnum" aria-label={`${PRICE} a month for life, was ${WAS}`}>
                <b aria-hidden="true">{PRICE}</b>
                <span aria-hidden="true">a month for life</span>
                <s className="reno-terms-was" aria-hidden="true">
                  {WAS}
                </s>
              </p>
              <p className="reno-terms-note">Lock it in before December 31. Use one ${CREDIT} credit and Plus has paid for itself.</p>
            </>
          ) : (
            <p className="reno-terms-note">The Reno presale has ended. Join Tapin Plus at the regular price.</p>
          )}
        </section>
        <section className="tpa-module tps-ladder tps-ladder-rail" aria-labelledby="reno-where">
          <h2 id="reno-where" className="tpa-h2 tps-ladder-title">
            What and where can I use it?
          </h2>
          <div className="tpa-places tpw tpw-b" data-railv="c3">
            <div className="tpa-rail-bar">
              <p className="tpa-places-sub">Every Plus place in Reno.</p>
              <div className="tpa-rail-arrows">
                <button type="button" className="tpa-rail-arrow" aria-label="Earlier places" onClick={() => railBy(-1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m14.5 6-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button type="button" className="tpa-rail-arrow" aria-label="More places" onClick={() => railBy(1)}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m9.5 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
            <ul className="tpa-rail" ref={rail}>
              {PLACES.map((v) => (
                <li key={v.id} className="tpa-place">
                  <div className="tpa-place-open reno-place">
                    <span className="tpa-place-shot">
                      <img className="tpa-place-photo" src={photo(v.id)} alt="" decoding="async" loading="lazy" />
                    </span>
                    <span className="tpa-glass tpa-tag">
                      <FlatMark className="tpa-tag-mark" />
                      Plus
                    </span>
                    <span className="tpa-place-name">
                      <img className="tpa-place-logo" src={logo(v.id)} alt="" decoding="async" loading="lazy" />
                      <span className="tpa-place-words">
                        <b>{v.name}</b>
                        <small>{v.kind}</small>
                        <small className="tpa-place-perk">{v.perk ?? `$${CREDIT} a week on $${MIN} · Save ${PERCENT}%`}</small>
                      </span>
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <ol>
            <li>
              <p>
                <b className="tnum">
                  Get ${CREDIT}
                  <br className="tps-ladder-br" /> credit
                </b>
                <span>at each spot every week when you spend&nbsp;${MIN}.</span>
              </p>
            </li>
            <li>
              <p>
                <b className="tnum">Save {PERCENT}%</b>
                <span>on your other orders, every&nbsp;day.</span>
              </p>
            </li>
            <li>
              <p>
                <b>Free beer</b>
                <span>at {PERK_LEAD?.name} with a purchase, once a day,&nbsp;21+.</span>
              </p>
            </li>
          </ol>
        </section>

        <div className="tpp-offer-col tps-offer-col">
          <section className="tpa-module tpa-offer tpa-s2" aria-label="Tapin Plus">
            <div className="ov ov-c" data-ph-show="">
              {/* Past the presale the checkout shows the price that's due. */}
              {on ? (
                <div className="ov-c-row ov-c-pay">
                  <span>You pay</span>
                  <b className="tnum">
                    <s className="reno-was">{WAS}</s> {PRICE}
                  </b>
                  <small className="tnum">a month for life</small>
                </div>
              ) : null}
              <div className="ov-c-row ov-c-get">
                <span>You get</span>
                <b className="tnum">{TOTAL}</b>
                <small className="tnum">every week, ${CREDIT} at each spot when you spend ${MIN}</small>
                <ul className="ov-c-more tnum">
                  <li>
                    <Percent />
                    Save {PERCENT}% every day
                  </li>
                  <li>
                    <Pint />
                    Free beer daily at {PERK_LEAD?.name}, 21+
                  </li>
                </ul>
              </div>
              {on ? (
                <div className="ov-spots tpg-clock" data-ph-show="">
                  <p className="tnum">
                    <b>Presale ends Dec 31</b> · {leftLine(left)}
                  </p>
                </div>
              ) : null}
            </div>
            {cta("card")}
            <p className="tpu-promise tpu-promise-card">
              <Shield />
              <span>
                <b>{REFUND_LEAD}</b>
                {refundIf("student")}
              </span>
            </p>
          </section>
          <div className="tpp-notes">
            <ul aria-label="Also with Plus">
              <li>
                <Star />
                <span>
                  <b>Points</b> on everything
                </span>
              </li>
              <li>
                <Back />
                <span>
                  <b>{REFUND_LEAD}</b>
                  {refundIf("student")}
                </span>
              </li>
              <li>
                <Phone />
                <span>
                  <b>Cancel anytime</b> in the Tapin app
                </span>
              </li>
            </ul>
          </div>
        </div>

        <section className="tpa-module" aria-labelledby="reno-steps">
          <h2 id="reno-steps" className="tpa-h2">
            How it works
          </h2>
          {on ? (
            <HowPhone audience="student" first={PRICE} firstLabel="Every month" monthly={PRICE} places={LOGOS} saveLine={SAVE_LINE} sampleNumber="(775) 555-0142" />
          ) : (
            <HowPhone audience="student" places={LOGOS} saveLine={SAVE_LINE} sampleNumber="(775) 555-0142" />
          )}
        </section>

        <section className="tpa-module" aria-labelledby="reno-faq">
          <h2 id="reno-faq" className="tpa-h2">
            Questions
          </h2>
          {faqFor(on).map((f) => (
            <details
              key={f.q}
              className="tpa-qa"
              onToggle={(e) => {
                if ((e.currentTarget as HTMLDetailsElement).open) track("reno_faq_opened", { q: f.q });
              }}
            >
              <summary>
                <span>{f.q}</span>
                <Chevron />
              </summary>
              <p>{f.a}</p>
            </details>
          ))}
        </section>

        <section className="tpa-close" aria-label="Join Tapin Plus">
          <img className="tpa-close-paper" src={PAPER_MARK} alt="" width="96" height="76" decoding="async" loading="lazy" />
          <h2 className="tpa-close-h">{on ? `${PRICE} a month for life` : "Join Tapin Plus Reno"}</h2>
          <p className="tpa-close-line">{on ? "The Reno presale price, locked in for as long as you’re a member. Ends December 31." : `${TOTAL} to spend every week across Reno.`}</p>
          {cta("close")}
        </section>

        <footer className="tpa-foot">
          <p>
            Get ${CREDIT} credit every week at each of {CREDIT_NAMES} when you spend ${MIN} there; it resets each week and doesn’t roll over. Save {PERCENT}% on your other orders there, every day. One per
            order: credit or {PERCENT}% off, not both. Credit and {PERCENT}% off don’t go toward alcohol. At {PERK_LEAD?.name}, a free beer with a purchase, once a day, 21+ with ID.
            Benefits start at each place as it goes live on Tapin. Cancel anytime.
          </p>
          <p className="tpa-links">
            {LEGAL.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                {l.label}
              </a>
            ))}
            <a href="mailto:support@tapin.app">support@tapin.app</a>
          </p>
        </footer>
      </main>
    </div>
  );
}
