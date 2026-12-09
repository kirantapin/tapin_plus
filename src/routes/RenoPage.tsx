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
   ordinary price. The $14.99 is Sam's: what Reno is said to cost after.

   THE BENEFITS. Blacksburg's, for now: $5 to spend at each spot every month,
   $5 back every week on $10, 15% off once a day, points. Kiran sets them up
   at each Reno place; the questions say they switch on as each spot goes
   live, because on 30 Nov none had them yet.

   Photos and logos (30 Nov 2026) came from each place's own site and from
   Tapin's storage: public/reno/<id>.jpg and <id>-logo.jpg. */

const POLICY = "2220e5ff-12b4-422b-9c18-36be156d4021";
/** Thu 31 Dec 2026, 11:59pm in Reno (PST, UTC-8). */
export const RENO_PRESALE_ENDS = Date.UTC(2027, 0, 1, 7, 59, 0);
export const RENO_PRESALE_POLICY = POLICY;
const PRICE = "$4.99";
/* Sam, 7 Dec 2026: "change /reno and parents to $8.99" (Plus goes to
   $8.99 in January, as on /claim). */
const WAS = "$8.99";
const CREDIT = 5;
const PERCENT = 15;

type RenoPlace = { id: string; name: string; kind: string; bar?: boolean };
const PLACES: RenoPlace[] = [
  { id: "rolledmountaincreamery", name: "Rolled Mountain Creamery", kind: "Rolled ice cream" },
  { id: "gooddayscafe", name: "Good Days Cafe", kind: "Coffee & cafe" },
  { id: "dubsreno", name: "Dubs Sports Lounge", kind: "Sports bar", bar: true },
  { id: "leaddogbrewing", name: "Lead Dog Brewing", kind: "Brewery & taproom", bar: true },
  /* The fifth (Sam, 30 Nov 2026): on Tapin already; its mark and the wings
     basket from crazydshotchicken.com. */
  { id: "crazydshotchicken", name: "Crazy D’s Hot Chicken", kind: "Hot chicken" },
];
const photo = (id: string) => asset(`/reno/${id}.jpg`);
const logo = (id: string) => asset(`/reno/${id}-logo.jpg`);
const LOGOS = PLACES.map((p) => ({ id: p.id, logo: logo(p.id) }));
const TOTAL = `$${PLACES.length * CREDIT}`;
/* The flat town art (Sam, 7 Dec 2026). */
/* ?v=2: the art was recoloured (9 Dec 2026); a new address skips old caches. */
const COLLAGE = asset("/groups/reno-day.webp?v=3");
const PAPER_MARK = asset("/brand/plus-paper-mark.svg");
const list = (names: string[]) => (names.length < 2 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);
const BARS = list(PLACES.filter((p) => p.bar).map((p) => p.name));

const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "What’s the presale?",
    a: `Join before December 31 and you pay ${PRICE} a month instead of ${WAS}, for as long as you’re a member. Your benefits switch on at each Reno spot as it goes live on Tapin, and we text you when they do.`,
  },
  {
    q: "What’s the catch?",
    a: "There isn’t one. Tapin is a handpicked group of Reno places that don’t compete for the same spend but share the same customers. The places fund the perks to reach more people, and Tapin puts the membership fee into promoting them. There’s no minimum spend and no marked-up menu. Cancel anytime.",
  },
  { q: "How do I cancel and get a refund?", a: `Cancel anytime in the Tapin app. ${refundAnswer("student")}` },
  {
    q: "How does it work?",
    a: `Get $${CREDIT} to spend at each of the ${PLACES.length} places every month, with no minimum spend. Earn $${CREDIT} back every week when you spend $10 on food and non-alcoholic drinks. Save ${PERCENT}% on your other orders, every day.`,
  },
  {
    q: "Are the bars included? How does credit work there?",
    a: `Yes. At ${BARS}, order on Tapin and show your phone. Your $${CREDIT} credit and the ${PERCENT}% go on anything but alcohol. Everything you order earns points, which you can trade for rewards.`,
  },
  {
    q: "Does my credit roll over? Can I use it with the 15%?",
    a: `No to both. Your $${CREDIT} at each place resets every month, so use it that month. And it’s one per order: credit on one, ${PERCENT}% off on another.`,
  },
  {
    q: "Will my price go up?",
    a: `No. Your ${PRICE} a month is locked in for as long as you’re a member, even as more places join. After the presale, new members pay ${WAS} a month.`,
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
const Coin = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <path d="M14.6 9.4c-.5-.8-1.5-1.2-2.6-1.2-1.5 0-2.6.8-2.6 1.9 0 2.6 5.4 1.3 5.4 4 0 1.1-1.2 1.9-2.8 1.9-1.2 0-2.2-.5-2.7-1.3M12 6.8v1.4m0 7.6v1.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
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
        <img className="tpa-band-art" src={COLLAGE} alt="" decoding="async" fetchPriority="high" />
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
              <span>in credit every month</span>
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
                        <small className="tpa-place-perk">
                          Get ${CREDIT} · Earn ${CREDIT} · Save {PERCENT}%
                        </small>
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
                  <br className="tps-ladder-br" /> to spend
                </b>
                <span>at each spot every month, no&nbsp;minimum.</span>
              </p>
            </li>
            <li>
              <p>
                <b className="tnum">Earn ${CREDIT} back</b>
                <span>every week when you spend $10.</span>
              </p>
            </li>
            <li>
              <p>
                <b className="tnum">Save {PERCENT}%</b>
                <span>on your other orders, every&nbsp;day.</span>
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
                <small className="tnum">to spend every month, ${CREDIT} at each spot</small>
                <ul className="ov-c-more tnum">
                  <li>
                    <Coin />
                    Earn ${CREDIT} back every week on $10+
                  </li>
                  <li>
                    <Percent />
                    Save {PERCENT}% every day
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
            <HowPhone audience="student" first={PRICE} firstLabel="Every month" monthly={PRICE} places={LOGOS} sampleNumber="(775) 555-0142" />
          ) : (
            <HowPhone audience="student" places={LOGOS} sampleNumber="(775) 555-0142" />
          )}
        </section>

        <section className="tpa-module" aria-labelledby="reno-faq">
          <h2 id="reno-faq" className="tpa-h2">
            Questions
          </h2>
          {FAQ.map((f) => (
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
          <p className="tpa-close-line">{on ? "The Reno presale price, locked in for as long as you’re a member. Ends December 31." : `${TOTAL} to spend every month across Reno.`}</p>
          {cta("close")}
        </section>

        <footer className="tpa-foot">
          <p>
            Get ${CREDIT} credit every month at each place, no minimum spend; it resets each month and doesn’t roll over. Earn ${CREDIT} back every week when you spend $10 on food
            and non-alcoholic drinks. Save {PERCENT}% on your other orders, every day. One per order: credit or {PERCENT}% off, not both. Credit and {PERCENT}% off don’t go toward
            alcohol. Benefits start at each place as it goes live on Tapin. Cancel anytime.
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
