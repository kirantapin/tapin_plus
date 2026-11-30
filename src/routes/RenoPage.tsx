import type { ReactNode } from "react";
import { useEffect } from "react";
import { useAuth } from "../context/auth_context";
import { useEventTracking } from "../context/event_tracking_context";
import { joinedThisVisit, onTownWaitlist } from "../model/waitlist";
import { openPlusWaitlist, usePlusCheckoutOpen } from "../shell/PlusCheckout";
import { useMedia } from "../shell/useMedia";
import { asset } from "../asset";
import { FlatMark } from "./parents_kit";
import "../styles/reno.css";

/* ══ /reno: TAPIN PLUS RENO (Sam, 30 Nov 2026: "let's get tapin plus reno
   going now, plus.tapin.app/reno", then "can we build a landing page like we
   have at plus.tapin.app for reno nevada ... here are the spots we have so
   far ... We'll add the benefits soon") ═══════════════════════════════════
   The home page's own parts (the collage band, the held card on the right,
   the places row, the questions, the foot), said for Reno. Plus isn't live
   in Reno yet: no Reno place has a Plus perk and the one Tapin Plus bundle
   covers Blacksburg. So every Join is the Reno waitlist (its own key,
   model/waitlist.ts, never the Blacksburg line), and nothing names a price,
   a date or a perk until Sam does. When the benefits come, each place's
   `perk` line takes them, and the page can sell.

   The places are Sam's list. Photos and logos came from each place's own
   site and Tapin's storage (30 Nov 2026): Rolled Mountain Creamery
   (rolledmountaincreamery.com: the app icon, the Oreo cup), Good Days Cafe
   (Tapin's own images), Dubs Sports Lounge (dubsreno.com: the logo, the
   crowd at the bar), Lead Dog Brewing (leaddogbrewing.com: the LD mark, the
   pour with their cans). */

type RenoPlace = { id: string; name: string; kind: string; perk: string };
const PLACES: RenoPlace[] = [
  { id: "rolledmountaincreamery", name: "Rolled Mountain Creamery", kind: "Rolled ice cream", perk: "Benefits coming soon" },
  { id: "gooddayscafe", name: "Good Days Cafe", kind: "Coffee & cafe", perk: "Benefits coming soon" },
  { id: "dubsreno", name: "Dubs Sports Lounge", kind: "Sports bar", perk: "Benefits coming soon" },
  { id: "leaddogbrewing", name: "Lead Dog Brewing", kind: "Brewery & taproom", perk: "Benefits coming soon" },
];
const photo = (id: string) => asset(`/reno/${id}.jpg`);
const logo = (id: string) => asset(`/reno/${id}-logo.jpg`);

const COLLAGE = asset("/groups/reno.webp");
const PAPER_MARK = asset("/brand/plus-paper-mark.svg");

const STEPS = [
  { when: "Today", h: "Join the waitlist", p: "Your number and a 6-digit code. Nothing to pay." },
  { when: "Soon", h: "We text you when it opens", p: "A text from Tapin when Tapin Plus opens in Reno." },
  { when: "Then", h: "See it, then decide", p: "You’ll see the places, the benefits and the price first. Join only if it’s worth it to you." },
];

const FAQ: { q: string; a: ReactNode }[] = [
  {
    q: "What is Tapin Plus?",
    a: "One membership for your favorite local spots. You pay one monthly price and get credit and savings at every Plus place in town, through the Tapin app.",
  },
  { q: "When does it open in Reno?", a: "There’s no date yet. Everyone on the waitlist gets a text when it opens." },
  { q: "What will I get?", a: "We’re setting the Reno benefits with each place now, and they’ll be on this page before it opens." },
  { q: "How much will it cost?", a: "Joining the waitlist is free. You’ll see the Reno price before it opens, and you decide then." },
  { q: "Which places are in it?", a: `${PLACES.map((p) => p.name).join(", ").replace(/, ([^,]*)$/, " and $1")} so far, with more to come.` },
  { q: "What texts will I get?", a: "Your sign-in code, then a text when Tapin Plus opens in Reno. Reply STOP any time to stop them." },
  {
    q: "Is Tapin Plus live anywhere now?",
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

export default function RenoPage() {
  const { track } = useEventTracking();
  const { userSession } = useAuth();
  const desk = useMedia("(min-width: 1024px)");
  /* Re-read when the join sheet closes, so the page says "on the list". */
  usePlusCheckoutOpen();
  const meta = userSession?.user?.user_metadata as Record<string, unknown> | undefined;
  const listed = onTownWaitlist(meta, "reno") || joinedThisVisit("reno");

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.surface = "tpa";
    const t = document.title;
    document.title = "Tapin Plus Reno · Coming soon";
    return () => {
      delete root.dataset.surface;
      document.title = t;
    };
  }, []);

  const join = (where: string, el?: HTMLElement | null) => {
    track("reno_waitlist_tapped", { where });
    openPlusWaitlist(`reno_${where}`, el ?? null, { town: "reno" });
  };
  const cta = (where: string, wide = false) =>
    listed ? null : (
      <button type="button" className={`tpa-cta${wide ? " tpa-cta-wide" : ""}`} onClick={(e) => join(where, e.currentTarget)}>
        Join the Reno waitlist
      </button>
    );

  return (
    <div className="tpa tpa-home tps reno">
      <aside className="tpa-wbar tpa-pbar" aria-label="Tapin Plus Reno">
        <i className="tpa-pbar-dot" aria-hidden="true" />
        <span className="tpa-pbar-long">Tapin Plus is coming to Reno. Join the waitlist to hear first.</span>
        <span className="tpa-pbar-short">Tapin Plus is coming to Reno</span>
      </aside>

      <header className="tpa-band tpu-band reno-band">
        <img className="tpa-band-art" src={COLLAGE} alt="" decoding="async" fetchPriority="high" />
        <div className="tpa-band-top">
          <span className="tpa-glass tpa-badge">
            <FlatMark className="tpa-badge-mark" />
            Plus Reno
          </span>
        </div>
        <div className="tpa-band-title">
          <div>
            <h1 className="tpu-h1">
              Tapin Plus is
              <br />
              coming to&nbsp;Reno
            </h1>
            <p className="tpu-sub">One membership for your favorite spots in Reno. Join the waitlist to hear the day it&nbsp;opens.</p>
            {desk ? (
              <div className="tpu-act tpu-act-member tpu-act-wl">
                {listed ? null : (
                  <button type="button" className="tpa-cta tpa-cta-white" onClick={(e) => join("band", e.currentTarget)}>
                    Join the Reno waitlist
                  </button>
                )}
                <div className="tpu-plate">
                  <i className="tpu-plate-dot" aria-hidden="true" />
                  <span className="tpu-plate-words">
                    <b>{listed ? "You’re on the Reno list" : "Coming soon"}</b>
                    <small>{listed ? "We’ll text you when it opens." : "Free to join. We text you when it opens."}</small>
                  </span>
                </div>
              </div>
            ) : (
              <div className="tpu-act tpu-act-wl-phone">
                {listed ? (
                  <p className="reno-listed">
                    <i aria-hidden="true" />
                    You’re on the Reno list
                  </p>
                ) : (
                  <button type="button" className="tpa-cta tpa-cta-white" onClick={(e) => join("band", e.currentTarget)}>
                    Join the Reno waitlist
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="tpa-sheet">
        {/* The held card on a computer (the home's offer column); on a phone
            it follows the places. */}
        {desk ? <RenoCard listed={listed} cta={cta("card", true)} /> : null}

        <section className="tpa-places reno-places" aria-labelledby="reno-where">
          <h2 id="reno-where" className="tpa-h2 tpa-h2-out">
            Where you’ll use it
          </h2>
          <div className="tpa-rail-bar">
            <p className="tpa-places-sub">The Reno spots so far. Benefits coming soon.</p>
            <span />
          </div>
          <ul className="tpa-rail">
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
                      <small className="tpa-place-perk">{v.perk}</small>
                    </span>
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {desk ? null : <RenoCard listed={listed} cta={cta("card", true)} />}

        <section className="tpa-module reno-how" aria-labelledby="reno-how-h">
          <h2 id="reno-how-h" className="tpa-h2">
            How it works
          </h2>
          <ol className="reno-steps">
            {STEPS.map((s, i) => (
              <li key={s.h}>
                <span className="reno-step-n tnum" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="reno-step-words">
                  <small>{s.when}</small>
                  <b>{s.h}</b>
                  <span>{s.p}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="tpa-module tpf" aria-labelledby="reno-faq">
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

        <section className="tpa-close" aria-label="Join the Reno waitlist">
          <img className="tpa-close-paper" src={PAPER_MARK} alt="" width="96" height="76" decoding="async" loading="lazy" />
          <h2 className="tpa-close-h">{listed ? "You’re on the Reno list" : "Get on the Reno list"}</h2>
          <p className="tpa-close-line">Tapin Plus is coming to Reno. We text you the day it opens.</p>
          {cta("close", true)}
        </section>

        <footer className="tpa-foot">
          <p>Tapin Plus Reno isn’t open yet. Joining the waitlist is free and doesn’t sign you up for anything you pay for.</p>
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

function RenoCard({ listed, cta }: { listed: boolean; cta: ReactNode }) {
  return (
    <section className="tpa-module tpa-offer tpu-wl-card reno-card" aria-label="Tapin Plus">
      <img className="tpa-offer-mark" src={PAPER_MARK} alt="" width="76" height="60" decoding="async" />
      <p className="tpa-member-kicker">Coming soon</p>
      <h2 className="tpa-h2">{listed ? "You’re on the Reno list" : "Tapin Plus Reno"}</h2>
      <p className="tpu-wl-copy">
        {listed
          ? "Thanks for joining. We’ll text you the day Tapin Plus opens in Reno."
          : "One membership for Reno’s local favorites. Join the waitlist and we’ll text you the day it opens."}
      </p>
      <ul className="reno-card-logos" aria-label={`${PLACES.length} Reno spots so far`}>
        {PLACES.map((p) => (
          <li key={p.id}>
            <img src={logo(p.id)} alt={p.name} title={p.name} width="40" height="40" decoding="async" />
          </li>
        ))}
      </ul>
      <p className="reno-card-line">{PLACES.length} Reno spots so far · benefits coming soon</p>
      {cta}
    </section>
  );
}
