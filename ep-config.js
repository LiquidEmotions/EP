/* ep-config.js — the one place for the orders web app address and a few site-wide switches.
   ordersUrl: paste the web app URL from ep-orders-script.gs (Deploy > Web app) between the quotes.
   It powers order numbers, saving orders, the Track Order page, confirmation emails and cart reminders. */
window.EP_CONFIG = {
  ordersUrl: "",

  /* Shown in the thin trust strip under the header. Leave 0 to hide it until you have a real number. */
  ordersCount: 0,

  /* How many days a price drop stays highlighted on the site after the tracker spots it. */
  priceDropDays: 14,

  /* Decants page: true = every brand starts open, false = brands start closed (a search or filter opens them). */
  decantGroupsOpen: false,

  /* "Someone bought ... 12 minutes ago" popups. Keep false until the orders script has a "recent" action;
     the popups only ever show real orders, never made-up ones. */
  recentOrders: false,

  /* The "Why Enigma" block on the home page. This is a first draft: rewrite it in your own words.
     Leave paragraphs empty ([]) to hide the block. */
  founder: {
    heading: "Why Enigma exists",
    paragraphs: [
      "Enigma began with decants: small, honest samples, so you can smell a perfume before paying for the whole bottle. Brand new bottles, testers and vials came later, for the same reason.",
      "Every listing says exactly what it is and what condition it is in. If a tester has no box, we say so. If something sells out, it says so, and you can ask us to tell you when it is back."
    ],
    signoff: "The Enigma Perfumes team"
  },

  whatsappCommunity: "https://chat.whatsapp.com/B5WdEerbCnMCQhUUtj97U0"
};
