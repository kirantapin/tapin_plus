/* ══ VALUE VERSIONS (Sam, 7 Dec 2026: "need to update this to show more of
   the value that you actually get from the program", then "can i see both
   options?") ═══════════════════════════════════════════════════════════════
   Sam picked A · three verbs (7 Dec 2026: "i like this most, but make sure
   people know that they get the $5 credit every week at every spot"): Get
   $15, Earn $5 back every week at every spot, Save 15%, then what it adds
   up to. B (a month of Plus, a worked receipt) was dropped.
   Facts (read-only DB, 7 Dec 2026): the monthly $5 is at The Burg, Olaika
   and The Milk Parlor; "Spend $10 get $5" runs weekly at each of the five
   spots; 15% off once a day at each spot.
   One card since 15 Dec 2026 (Sam: "clean up ... everything under the right
   side"): the three verbs, what they add up to, the refund. */
import type { ReactNode } from "react";
import { MONTHLY_CREDIT_NAMES, MONTHLY_CREDIT_TOTAL } from "../model/monthlyCredit";
import "../styles/value-versions.css";

/** `pay`: null where the page doesn't say the price (model/priceGate.ts).
 *  `children`: the card's last row, the refund. */
export function ValueThree({ pay, children }: { pay: string | null; children?: ReactNode }) {
  return (
    <div className="vv tnum">
      <div className="vv-card">
        <div className="vv-tiles">
          <div className="vv-tile">
            <small>Get</small>
            <b>{MONTHLY_CREDIT_TOTAL}</b>
            <span>free every month, $5 each at {MONTHLY_CREDIT_NAMES}, on eligible items</span>
          </div>
          <div className="vv-tile">
            <small>Earn</small>
            <b>$5 back</b>
            <span>every week, at every Plus spot, when you spend $10 there. Up to $25 a week.</span>
          </div>
          <div className="vv-tile">
            <small>Save</small>
            <b>15%</b>
            <span>off your order, once a day at each Plus spot</span>
          </div>
        </div>
        <p className="vv-sum">
          <span>You save about*</span>
          <b>$50 a month</b>
          {pay ? <span className="vv-sum-pay">You pay {pay}</span> : null}
        </p>
        {children}
      </div>
      <p className="vv-note">
        *For about $100 a month of orders at Plus spots: $15 free, $20 back over four weeks, and 15% off. You also get Plus deals at Crumbl, Italiano’s and Playa Bowls.
      </p>
    </div>
  );
}
