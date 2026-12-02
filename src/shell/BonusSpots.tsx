import { MONTHLY_CREDIT_NAMES, hasMonthlyCredit } from "../model/monthlyCredit";
import type { ReactNode } from "react";
import { BAR_IDS, venueCovers } from "../model/content";
import { PERCENT, PLACES } from "../routes/parents_kit";

/* ══ $5 BONUS CREDIT AT EACH SPOT (Sam, 9 Nov 2026) ════════════════════════
   The small section right under the band on plus.tapin.app, and on /parents
   too ("should include this on the parent plus page too I think"): one line,
   then the five places' logos each with its $5. A computer lays it out as two
   sides, the words with the $25 total on the left, the five places named on
   the right. Styles: .tps-unlock* in plus-app.css. */
const CREDIT = 5;
export function BonusSpots({
  they = false,
  only,
  logos = true,
  title,
  rail,
}: {
  they?: boolean;
  only?: string;
  /** The five logos under Get (off when the places row sits beside it). */
  logos?: boolean;
  /** A heading you can see, in place of the hidden one. */
  title?: string;
  /** The places row, above the rungs in place of the logos (?wherev=b). */
  rail?: ReactNode;
}) {
  /* A place's own page (/coffeeholics, Sam, 10 Nov 2026: "scoped
     specifically to the Coffeeholics brand"): that place alone, its logo
     beside its $5, the 15% under it. */
  const one = only ? PLACES.find((p) => p.id === only) : undefined;
  if (one)
    return (
      <section className="tpa-module tps-unlock tps-unlock-one" aria-labelledby="tps-unlock-h">
        <div className="tps-unlock-say">
          <img className="tps-unlock-logo" src={one.logo} alt="" decoding="async" />
          <div>
            <h2 id="tps-unlock-h" className="tps-unlock-h">
              {hasMonthlyCredit(one.id) ? (
                <>
                  <b>${CREDIT} credit</b> every month at {one.name}
                </>
              ) : (
                <>
                  <b>${CREDIT} back</b> every week you spend&nbsp;$10 at {one.name}
                </>
              )}
            </h2>
            {/* At a bar (The Burg, 12 Nov 2026) it says what the $5s and
                15% go on, never alcohol, and events where Plus covers
                tickets (Sam: "also this would include events"). */}
            {/* No "no markup" on a place's page, and the monthly $5 is on
                eligible items (Sam, 17 Nov 2026: "let's not have the 'no
                markup' text", and the credit "may only be eligible for
                specific items"). */}
            <p className="tps-unlock-sub">{!hasMonthlyCredit(one.id) ? "On food and non-alcoholic\u00a0drinks." : BAR_IDS.has(one.id) ? `On food, non-alcoholic drinks${venueCovers[one.id]?.includes("tickets") ? " and events" : ""}. No\u00a0minimum.` : "On eligible items. No minimum\u00a0spend."}</p>
          </div>
        </div>
        {/* The weekly $5 back too (Sam, 12 Nov 2026: "for the coffeeholics
            page, I think we should show the spend $10 get $5 back weekly"),
            in the ladder's words. */}
        {hasMonthlyCredit(one.id) ? (
          <p className="tps-unlock-or">
            <b>Earn ${CREDIT} back</b> every week when you spend&nbsp;$10{BAR_IDS.has(one.id) ? " on\u00a0food" : ""}
          </p>
        ) : null}
        <p className="tps-unlock-or">
          <b>Then {PERCENT}% off</b> your other orders, once&nbsp;a&nbsp;day
        </p>
      </section>
    );
  /* The original ladder, back (Sam, 11 Nov 2026, after the wells: "honestly
     this version was great, let's just do this one like what we had
     originally"). ?ladv=a|b|c still preview the three versions. */
  const lv = ladderVersion();
  if (lv) return <LadderVersion v={lv} they={they} />;
  return (
    <section className={`tpa-module tps-ladder${rail ? " tps-ladder-rail" : ""}`} aria-labelledby="tps-ladder-h">
      <h2 id="tps-ladder-h" className={title ? "tpa-h2 tps-ladder-title" : "tpp-sr"}>
        {title ?? "What you get with Tapin Plus"}
      </h2>
      {/* The places row first, right under the heading, and the three rungs
          under it (Sam, 15 Nov 2026, of B: "I think the ticker should go
          right above"). */}
      {rail ?? null}
      <ol>
        <li>
          <p>
            {/* The two $5s told apart in the labels themselves (Sam, 10
                Nov 2026: "make the labels get $5 free and earn $5 back"),
                then "$5 to spend" instead of "$5 free" (11 Nov). */}
            <b className="tnum">
              Get ${CREDIT}
              <br className="tps-ladder-br" /> to spend
            </b>
            <span>every month at {MONTHLY_CREDIT_NAMES}.</span>
          </p>
          {rail ? null : (logos ? (
            <ul className="tps-ladder-spots">
              {PLACES.filter((p) => hasMonthlyCredit(p.id)).map((p) => (
                <li key={p.id}>
                  <img src={p.logo} alt={p.name} decoding="async" />
                  <span className="tnum" aria-hidden="true">
                    ${CREDIT}
                  </span>
                </li>
              ))}
            </ul>
          ) : null)}
        </li>
        <li>
          <p>
            <b className="tnum">Earn ${CREDIT} back</b>
            <span>every week when {they ? "they spend" : "you spend"} $10, at every Plus&nbsp;spot.</span>
          </p>
        </li>
        <li>
          <p>
            <b className="tnum">Save {PERCENT}%</b>
            <span>on {they ? "their" : "your"} other orders, every&nbsp;day.</span>
          </p>
        </li>
      </ol>
    </section>
  );
}

/* ══ THREE PREVIEWS OF THE LADDER (Sam, 10 Nov 2026: "can I get 3 versions
   of this section actually? It's not quite there yet"). Sam picked B ·
   Wells, the default; ?ladv=a and ?ladv=c still preview the other two.
   Styles: .tps-lv*. */
type LadderV = "a" | "b" | "c";
const ladderVersion = (): LadderV | null => {
  if (typeof window === "undefined") return null;
  const v = new URLSearchParams(window.location.search).get("ladv");
  return v === "a" || v === "b" || v === "c" ? v : null;
};

const Gift = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.5V20M12 7.5C10.8 4.8 7.5 4.2 7.5 6.2c0 1.3 2.6 1.3 4.5 1.3Zm0 0c1.2-2.7 4.5-3.3 4.5-1.3 0 1.3-2.6 1.3-4.5 1.3Z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
  </svg>
);
const Back = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3M19.5 4v4h-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M14 9.6c-.4-.6-1.1-.9-2-.9-1.1 0-1.9.6-1.9 1.4 0 1.9 4 1 4 3 0 .8-.9 1.5-2.1 1.5-.9 0-1.6-.4-2-1M12 7.6v1.1m0 6v1.1" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const Pct = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M18 6 6 18M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16 18a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const rungs = (they: boolean) => [
  { key: "get", verb: "Get", amt: `$${CREDIT}`, tail: "to spend", rest: `every month at ${MONTHLY_CREDIT_NAMES}.`, Glyph: Gift },
  { key: "earn", verb: "Earn", amt: `$${CREDIT}`, tail: "back", rest: `every week when ${they ? "they spend" : "you spend"} $10.`, Glyph: Back },
  { key: "save", verb: "Save", amt: `${PERCENT}%`, tail: "", rest: `on ${they ? "their" : "your"} other orders, every\u00a0day.`, Glyph: Pct },
];

const Spots = () => (
  <ul className="tps-lv-spots" aria-label="The places with the monthly $5">
    {PLACES.filter((p) => hasMonthlyCredit(p.id)).map((p) => (
      <li key={p.id}>
        <img src={p.logo} alt={p.name} decoding="async" />
      </li>
    ))}
  </ul>
);

function LadderVersion({ v, they }: { v: LadderV; they: boolean }) {
  const list = rungs(they);
  return (
    <section className={`tpa-module tps-lv tps-lv-${v}`} aria-labelledby="tps-ladder-h">
      <h2 id="tps-ladder-h" className="tpp-sr">
        What you get with Tapin Plus
      </h2>
      {v !== "b" && <Spots />}
      <ol>
        {list.map(({ key, verb, amt, tail, rest, Glyph }) => (
          <li key={key}>
            {v === "a" ? (
              /* A · FIGURES: the amount is the picture. "$5" and "15%" set
                 big in money green, the verb and its word either side at
                 half size, so the three read as Get $5 free / Earn $5 back
                 / Save 15% at a glance and the line under says when. */
              <>
                <p className="tps-lv-fig tnum">
                  {verb} <strong>{amt}</strong> {tail}
                </p>
                <p className="tps-lv-rest">{rest}</p>
              </>
            ) : v === "b" ? (
              /* B · THREE WELLS: each benefit on its own grey well with a
                 glyph (a gift, money coming back, a percent), the way a
                 wallet lists what's on the card. The five logos sit in the
                 first well, under "at each spot", the thing they show (Sam:
                 the logos above "still feel out of place"). */
              <>
                <span className="tps-lv-glyph">
                  <Glyph />
                </span>
                <p className="tps-lv-label tnum">
                  {verb} {amt} {tail}
                </p>
                <p className="tps-lv-rest">{rest}</p>
                {key === "get" && <Spots />}
              </>
            ) : (
              /* C · THE SENTENCE: no table at all, three plain sentences in
                 big type, the verb and amount in green. Reads like someone
                 telling you what you get. */
              <p className="tps-lv-say tnum">
                <b>
                  {verb} {amt}
                  {tail ? ` ${tail}` : ""}
                </b>{" "}
                {rest}
              </p>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

/* ══ WHAT AND WHERE, UNDER THE HEADER (?wherev=, Sam, 15 Nov 2026) ════════
   A · LadderLead: the ladder as the places row's first card, the same size
   as a place, so "what" and "where" read as one row. C · LadderSay: the
   ladder as three plain lines over the row, no box. Styles: .tpw-*. */
export function LadderLead({ they = false }: { they?: boolean }) {
  return (
    <div className="tpw-lead-card">
      <p className="tpw-lead-h">
        <b>Plus</b> at every spot
      </p>
      <ol>
        <li>
          <b className="tnum">Get ${CREDIT}</b>
          <span>a month at {MONTHLY_CREDIT_NAMES}</span>
        </li>
        <li>
          <b className="tnum">Earn ${CREDIT} back</b>
          <span>every week {they ? "they spend" : "you spend"} $10</span>
        </li>
        <li>
          <b className="tnum">Save {PERCENT}%</b>
          <span>on {they ? "their" : "your"} other orders</span>
        </li>
      </ol>
      <p className="tpw-lead-go" aria-hidden="true">
        Swipe for the places
        <svg viewBox="0 0 24 24">
          <path d="M5 12h13m-5-5 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </p>
    </div>
  );
}

export function LadderSay({ they = false }: { they?: boolean }) {
  return (
    <ol className="tpw-say" aria-label="What you get with Tapin Plus">
      <li>
        <b className="tnum">Get ${CREDIT} to spend</b> every month at {MONTHLY_CREDIT_NAMES}.
      </li>
      <li>
        <b className="tnum">Earn ${CREDIT} back</b> every week when {they ? "they spend" : "you spend"}&nbsp;$10.
      </li>
      <li>
        <b className="tnum">Save {PERCENT}%</b> on {they ? "their" : "your"} other orders, every&nbsp;day.
      </li>
    </ol>
  );
}
