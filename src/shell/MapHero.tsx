import { useState, type MouseEvent, type ReactNode, type Ref } from "react";
import { Link } from "react-router-dom";
import { asset } from "../asset";
import TapInLogo from "./TapInLogo";
import { hasMonthlyCredit } from "../model/monthlyCredit";

/* ══ THE MAP HEADER (Sam, 7 Dec 2026: "clean it up and make it align more
   with the website, maybe we have the map header similar to the plus page on
   the go.tapin.app site") ════════════════════════════════════════════════════
   go.tapin.app/pages/plus's hero, in this site's terms: the night map, the
   places as logo pins, a Plus switch that lifts the Plus places and shows
   each one's deal, and the floating white header. The map is the site's own
   art (public/brand/town-map.svg, OpenStreetMap data); the pins are placed for
   the picture, not at the places' addresses, and the note says so. Every
   deal on a pin is one the place runs today (model/monthlyCredit.ts). */

type Pin = { id: string; name: string; logo: string; plus: boolean; x: number; y: number; mx: number; my: number };

const PINS: Pin[] = [
  { id: "coffeeholicsva", name: "Coffeeholics", logo: "logos/coffeeholicsva.jpeg", plus: true, x: 62, y: 30, mx: 22, my: 30 },
  { id: "theburg", name: "The Burg", logo: "logos/theburg.jpeg", plus: true, x: 80, y: 46, mx: 50, my: 62 },
  { id: "crumbl", name: "Crumbl", logo: "logos/crumbl.png", plus: false, x: 72, y: 20, mx: 52, my: 12 },
  { id: "themilkparlor", name: "The Milk Parlor", logo: "logos/themilkparlor.jpeg", plus: true, x: 90, y: 70, mx: 78, my: 30 },
  { id: "olaika", name: "Olaika", logo: "logos/olaika.jpeg", plus: true, x: 60, y: 82, mx: 22, my: 95 },
  { id: "italianospizza", name: "Italiano's", logo: "logos/italianospizza.jpeg", plus: false, x: 88, y: 22, mx: 90, my: 70 },
  { id: "sweetopia", name: "Sweetopia", logo: "logos/sweetopia.jpeg", plus: true, x: 76, y: 72, mx: 78, my: 95 },
  { id: "playabowls", name: "Playa Bowls", logo: "logos/playabowls.png", plus: false, x: 55, y: 56, mx: 8, my: 66 },
];

const dealFor = (id: string) => (hasMonthlyCredit(id) ? "$5 free a month" : "$5 back weekly");

export function MapHero({
  heroRef,
  title,
  sub,
  act,
  aside,
  mark,
  chip,
  onMembers,
}: {
  chip?: ReactNode;
  heroRef?: Ref<HTMLElement>;
  title: ReactNode;
  sub: ReactNode;
  act: ReactNode;
  aside?: ReactNode;
  mark: ReactNode;
  onMembers?: (e: MouseEvent<HTMLAnchorElement>) => void;
}) {
  const [on, setOn] = useState(false);
  let p = 0;
  return (
    <header ref={heroRef} className={`mh${on ? " is-on" : ""}`}>
      <nav className="mh-bar" aria-label="Tapin Plus">
        <Link to="/" className="mh-logo" aria-label="Tapin Plus home">
          <TapInLogo />
        </Link>
        <Link className="mh-members" to="/in" onClick={onMembers}>
          Members
        </Link>
      </nav>
      <div className="mh-card">
      <div className="mh-map" aria-hidden="true">
        <img className="mh-img" src={asset("brand/town-map.svg")} alt="" draggable={false} />
        <span className="mh-veil" />
      </div>
      <div className="mh-scrim" aria-hidden="true" />
      <ul className="mh-pins" aria-label="Places on Tapin">
        {PINS.map((pin, i) => (
          <li
            key={pin.id}
            className={`mh-pin${pin.plus ? " is-plus" : ""}`}
            style={{ ["--x" as string]: pin.x, ["--y" as string]: pin.y, ["--mx" as string]: pin.mx, ["--my" as string]: pin.my, ["--i" as string]: i, ["--p" as string]: pin.plus ? p++ : 0 }}
          >
            <span className="mh-logo-pin">
              <img src={asset(pin.logo)} alt="" width={46} height={46} draggable={false} />
            </span>
            {pin.plus ? (
              <span className="mh-tag" aria-hidden="true">
                <span className="mh-tag-in">
                  <small>{pin.name}</small>
                  <b>{dealFor(pin.id)}</b>
                </span>
              </span>
            ) : null}
            <span className="sr-only">{pin.plus ? `${pin.name}, on Plus: ${dealFor(pin.id)}` : pin.name}</span>
          </li>
        ))}
      </ul>
      <div className="mh-words">
        {chip ? <p className="mh-chip mh-chip-town">{chip}</p> : null}
        <h1 className="mh-title">{title}</h1>
        <p className="mh-sub">{sub}</p>
        <div className="mh-act">
          {act}
          <button className="mh-switch" type="button" role="switch" aria-checked={on} onClick={() => setOn((v) => !v)}>
            <span className="mh-switch-label">
              <span className="mh-mark">{mark}</span>
              Plus
            </span>
            <span className="mh-track" aria-hidden="true">
              <span className="mh-knob" />
            </span>
          </button>
        </div>
        {aside ? <p className="mh-aside">{aside}</p> : null}
      </div>
      <p className="mh-note">Real Tapin places, pinned for the picture, not at their addresses. Map © OpenStreetMap.</p>
      </div>
      <p className="sr-only" aria-live="polite">{on ? "Showing the Plus places and their deals" : ""}</p>
    </header>
  );
}
