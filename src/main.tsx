import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { installDetailsMotion } from "./shell/detailsMotion";
import { openAmbassadorLink } from "./model/ambassador";

/* Every accordion on the Plus pages opens and closes in motion. */
installDetailsMotion();
import { AuthProvider } from "./context/auth_context";
import { EventTrackingProvider } from "./context/event_tracking_context";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
/* After layout.css: the simulated feed (§34) takes its own width over the
   column's `:where()` cap on source order. */
import "./styles/feed.css";
import "./styles/pitch.css";
import "./styles/figures.css";
import "./styles/how.css";
import "./styles/reserve.css";
import "./styles/card.css";
import "./styles/venue.css";
import "./styles/campaign.css";
import "./styles/simple.css";
/* Last: `data-lit` inverts the ramp on a modal subtree and has to beat the
   per-surface token blocks in reserve.css that it is overriding. */
import "./styles/light.css";
import "./styles/arrival.css";
/* The home page in the app's own look (3 Nov 2026), scoped under .tpa. */
import "./styles/plus-app.css";
import "./styles/plus-checkout.css";
/* The parents flow (Sam, 5 Nov 2026; docs/parents/API.md). */
import "./styles/parents.css";
import "./styles/parent-checkout.css";
import "./styles/parent-pages.css";
import "./styles/gift.css";
/* The account pages, /in and /parents/account (9 Nov 2026). */
import "./styles/account.css";
import "./styles/members-pass.css";

/* Before the router and tracking read the address. */
openAmbassadorLink();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* THE TRAILING SLASH MUST GO. BASE_URL is "/blacksburg/" but the path
        the browser is on is "/blacksburg" — with the slash left on, no
        route matches and the app renders nothing at all. The sibling
        prototype strips it the same way. At base "/" this is a no-op. */}
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, "")}>
      {/* The session is read once, above the router: the checkout needs an
          access token, and /in needs to know whether anyone is signed in. */}
      {/* Tracking wraps auth, not the other way round: `auth_context` calls
          `identify` when a session appears, so the events API has to exist
          above it. Same order as the merchant app's index.js. */}
      <EventTrackingProvider>
        <AuthProvider>
          <App />
        </AuthProvider>
      </EventTrackingProvider>
    </BrowserRouter>
  </StrictMode>,
);
