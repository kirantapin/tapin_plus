/* ══ WHERE THE MONTHLY $5 IS (Sam, 2 Dec 2026: "for coffeeholics and
   sweetopia, we aren't doing the $5 credit monthly anymore, it's just the
   spend $10 get $5 weekly") ═════════════════════════════════════════════════
   The monthly $5 is at The Burg, Olaika and The Milk Parlor. The weekly $5
   back on $10 and the 15% are at all five. Blacksburg only: another town's
   places (/reno) aren't in this list. */
const MONTHLY_CREDIT_OFF: ReadonlySet<string> = new Set(["coffeeholicsva", "sweetopia"]);
export const hasMonthlyCredit = (id: string) => !MONTHLY_CREDIT_OFF.has(id);
export const MONTHLY_CREDIT_SPOTS = 3;
/** "$15": $5 at each of the three. */
export const MONTHLY_CREDIT_TOTAL = `$${MONTHLY_CREDIT_SPOTS * 5}`;
export const MONTHLY_CREDIT_NAMES = "The Burg, Olaika and The Milk Parlor";
/** The same, with the name kept whole on one line. */
export const WEEKLY_ONLY_NAMES = "Coffeeholics and Sweetopia";
