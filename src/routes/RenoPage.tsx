import { useRef } from "react";
import { useAuth } from "../context/auth_context";
import { useEventTracking } from "../context/event_tracking_context";
import { joinedThisVisit, onTownWaitlist } from "../model/waitlist";
import { openPlusWaitlist, usePlusCheckoutOpen } from "../shell/PlusCheckout";
import { asset } from "../asset";
import { Page } from "./ClaimSeat";
import { Benefits } from "./MembersPass";
import { FlatMark } from "./parents_kit";
import "../styles/reno.css";

/* ══ /reno: TAPIN PLUS RENO, THE WAITLIST (Sam, 30 Nov 2026: "let's get
   tapin plus reno going now, plus.tapin.app/reno", with his collage of the
   Reno arch) ════════════════════════════════════════════════════════════════
   Plus isn't in Reno yet: four Reno places are on Tapin (Crazy D's Hot
   Chicken, Rolled Mountain Creamery, Good Days Cafe, Welcome Week Reno), but
   none has a Plus perk, and the one Tapin Plus bundle covers Blacksburg. So
   this page sells nothing. It takes a number for the Reno list (its own key,
   model/waitlist.ts, never the Blacksburg line) and says only true things:
   coming to Reno, no date, no price, no places named until Sam names them.
   What Plus is comes from Blacksburg, said as Blacksburg.

   /claim's Split: the dark panel (in the collage's navy) with the words and
   the one button; on the right the collage, the steps, Blacksburg's perks
   and the questions. On a phone the collage sits under the brand. */

const STEPS = [
  { h: "Join the waitlist", p: "Your number and a 6-digit code. Nothing to pay." },
  { h: "We text you when it opens", p: "A text from Tapin when Tapin Plus opens in Reno." },
  { h: "See it, then decide", p: "You’ll see the Reno places and the price first. Join only if it’s worth it to you." },
];

const FAQ: { q: string; a: React.ReactNode }[] = [
  { q: "When does it open in Reno?", a: "There’s no date yet. Everyone on the waitlist gets a text when it opens." },
  { q: "How much will it cost?", a: "Joining the waitlist is free. You’ll see the Reno price before it opens, and you decide then." },
  { q: "Which Reno places are in it?", a: "We’ll name them before it opens." },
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

const ART = asset("/groups/reno.webp");
const ART_ALT = "A collage of downtown Reno: the Reno arch over Virginia Street, the casino towers and the Sierra behind, under an orange sun.";

function Chevron() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function RenoPage() {
  const { track } = useEventTracking();
  const { userSession } = useAuth();
  /* Re-read when the join sheet closes, so the panel says "on the list". */
  usePlusCheckoutOpen();
  const meta = userSession?.user?.user_metadata as Record<string, unknown> | undefined;
  const listed = onTownWaitlist(meta, "reno") || joinedThisVisit("reno");
  const cta = useRef<HTMLButtonElement | null>(null);

  const join = () => {
    track("reno_waitlist_tapped");
    openPlusWaitlist("reno", cta.current, { town: "reno" });
  };

  return (
    <Page title="Tapin Plus Reno · Coming soon" className="tpa tpa-home tps cs cs-split reno">
      <div className="sp">
        <aside className="sp-left">
          <span className="sp-brand">
            <FlatMark className="sp-mark" />
            Tapin Plus Reno
          </span>
          <figure className="reno-art reno-art-phone">
            <img src={ART} alt={ART_ALT} width="1125" height="804" decoding="async" fetchPriority="high" />
          </figure>
          <div className="sp-mid">
            <div className="sp-txt">
              <span className="reno-soon">
                <i aria-hidden="true" />
                Coming soon
              </span>
              <h1 className="sp-h">Tapin Plus is coming to Reno.</h1>
              <p className="sp-lede">One membership for your favorite local spots in Reno. Join the waitlist and we’ll text you when it opens.</p>
              {listed ? (
                <>
                  <p className="sp-since" role="status">
                    <i aria-hidden="true" />
                    You’re on the Reno list
                  </p>
                  <p className="sp-fine">We’ll text you when it opens.</p>
                </>
              ) : (
                <>
                  <button ref={cta} type="button" className="sp-cta" onClick={join}>
                    Join the Reno waitlist
                  </button>
                  <p className="sp-fine">Free to join. Just your number.</p>
                </>
              )}
            </div>
          </div>
          <p className="sp-fine reno-elsewhere">
            At Virginia Tech? <a href="/">Tapin Plus is live in Blacksburg</a>
          </p>
        </aside>
        <main className="sp-right">
          <figure className="reno-art reno-art-desk">
            <img src={ART} alt={ART_ALT} width="1125" height="804" decoding="async" />
          </figure>
          <section className="sp-sec" aria-labelledby="reno-how">
            <span className="sp-kick">How it works</span>
            <h2 id="reno-how" className="sp-h2">
              Three steps to Plus in Reno
            </h2>
            <ol className="cl-steps">
              {STEPS.map((s) => (
                <li key={s.h}>
                  <b>{s.h}</b>
                  <span>{s.p}</span>
                </li>
              ))}
            </ol>
          </section>
          <section className="sp-sec" aria-labelledby="reno-bburg">
            <span className="sp-kick">Live at Virginia Tech</span>
            <h2 id="reno-bburg" className="sp-h2">
              What Plus does in Blacksburg
            </h2>
            <Benefits className="cl-ben" />
            <p className="reno-note">Reno’s places and perks will be announced before it opens.</p>
          </section>
          <section className="tpa-module cs-faq" aria-labelledby="reno-faq">
            <h2 id="reno-faq" className="tpa-h2">
              Questions
            </h2>
            {FAQ.map((f) => (
              <details key={f.q} className="tpa-qa" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && track("reno_faq_opened", { q: f.q })}>
                <summary>
                  <span>{f.q}</span>
                  <Chevron />
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </section>
          <footer className="mv-foot reno-foot">
            <p className="mv-help">
              Questions? <a href="mailto:support@tapin.app">support@tapin.app</a>
            </p>
            <p className="mv-links">
              <a href="https://go.tapin.app/terms-and-conditions" target="_blank" rel="noopener noreferrer">
                Terms
              </a>
              <a href="https://go.tapin.app/privacy-policy" target="_blank" rel="noopener noreferrer">
                Privacy
              </a>
            </p>
          </footer>
        </main>
      </div>
    </Page>
  );
}
