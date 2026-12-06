/*
  Wedding details — one place to change things.
  The save the date reads from here, and the future wedding website will too.
*/
window.WEDDING = {
  couple: {
    one: { first: "Sara", last: "DiBenedetto" },
    two: { first: "Luca", last: "Delfinis" },
  },

  // Countdown target. Ceremony time isn't set yet — update the time when it is.
  // (-04:00 = Eastern Daylight Time, which Barrie is on in August.)
  dateISO: "2027-08-21T16:00:00-04:00",

  venue: {
    name: "Heritage Estate Winery and Events",
    street: "421 Penetanguishene Rd",
    city: "Barrie",
    region: "ON",
    postal: "L4M 0H1",
  },

  // Paste your Google Apps Script "Web app" URL here (see README.md).
  // While this is empty, replies are only saved in the browser for testing.
  formEndpoint: "https://script.google.com/macros/s/AKfycbw9wA5k3fZ70MFbBv2HLsWzt2Gm1zGwHV4Gu8CLDnawV_s3HlrsVkwFMUoe3EuaqRBNoQ/exec",

  // How the envelope opens:
  //   "photo" → it opens into the full-screen lake photo, then guests scroll down
  //   "cards" → the original: the name card and photo rise out of the envelope
  openStyle: "cards",

  // Once the wedding website exists, put its address here and a link appears
  // at the bottom of the save the date.
  websiteUrl: "",
};
