// ===== Edit wedding details here. Every concept page reads this file. =====
window.CONFIG = {
  groom: "Mukul", groomFull: "Mukul", groomHome: "Seattle, WA",
  bride: "Shruti", brideFull: "Shruti", brideHome: "Seattle, WA",
  dateText: "11 & 12 February 2027",

  // Paste your Google Apps Script web app URL here (see README.md).
  // Leave empty to test: RSVPs then only print in the browser console.
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbyMoP8gJRYD_WFZsQl2Kz_2fKtfL5-RHxCNJwsK4wZNNU25Jjc-tlYz6OSgCioB1QnK/exec",
  rsvpBy: "10 January 2027",

  weddingStart: "2027-02-12T19:00:00+05:30", // countdown target (India time)

  venueName: "Royal Pepper Hotels and Resorts",
  venueAddress: "87 Milestone, Jaipur - Delhi Expy, Kathuwas 123401, India",

  // Wedding hashtags ("lovetags")
  lovetags: [
    { tag: "#MuSkurahat", why: "MUkul + Shruti hide inside “muskurahat”, a smile." },
    { tag: "#DeployedToForever", why: "Two software engineers, one final release." },
    { tag: "#ShruSeMukulTak", why: "From Shruti to Mukul, and on to forever." }
  ],

  // Our story (chapters). Edit freely.
  story: [
    { season: "Season 1", place: "Amazon", title: "Two SDEs, one campus", photo: "6820", split: ["s1-mukul", "s1-shruti"],
      text: "We met at Amazon: two North Indians far from home, bonding over food, work and long talks." },
    { season: "Season 2", place: "Together", title: "Friends to forever", photo: "6972",
      text: "Coffee breaks turned into weekend plans, badminton, cycling and gaming nights, and then “let’s tell our families”." },
    { season: "Season 3", place: "Seattle", title: "A new home", photo: "sea-13", pos: "50% 72%",
      text: "Our journey took us across the world to Seattle, where we still work at Amazon, now as a team for life." },
    { season: "Season 4", place: "Home", title: "The roka", photo: "6955",
      text: "Our families blessed us with a lovely roka. Now we come home to celebrate with all of you." }
  ],

  // Draft events. Change names, times or remove events freely.
  events: [
    {
      day: "Thursday, 11 February 2027", short: "Thu, 11 Feb",
      items: [
        { id: "haldi", name: "Haldi", hindi: "हल्दी", time: "Morning · time TBA", icon: "🌼",
          colors: ["#f9c80e", "#f86624"], note: "A sunny ceremony full of turmeric, laughter and blessings.", dress: "Yellow" },
        { id: "mehndi", name: "Mehndi", hindi: "मेहंदी", time: "Afternoon · time TBA", icon: "🌿",
          colors: ["#7fb069", "#2e6b3f"], note: "Henna, folk songs and lots of chai.", dress: "Green" },
        { id: "sangeet", name: "Sangeet", hindi: "संगीत", time: "Evening · time TBA", icon: "🎶",
          colors: ["#7b2cbf", "#c3195d"], note: "Bhangra, Bollywood and you. Bring your dancing shoes.", dress: "Glam" }
      ]
    },
    {
      day: "Friday, 12 February 2027", short: "Fri, 12 Feb",
      items: [
        { id: "baraat", name: "Baraat", hindi: "बारात", time: "Evening · time TBA", icon: "🐎",
          colors: ["#d00000", "#ffba08"], note: "Dhol, dance and the groom's grand arrival.", dress: "Festive" },
        { id: "jaimala", name: "Jaimala", hindi: "जयमाला", time: "Evening · time TBA", icon: "💐",
          colors: ["#ff6f91", "#9d0208"], note: "The exchange of garlands.", dress: "Festive" },
        { id: "phere", name: "Phere", hindi: "फेरे", time: "Night · time TBA", icon: "🔥",
          colors: ["#e85d04", "#6a040f"], note: "Seven sacred rounds around the holy fire.", dress: "Traditional" }
      ]
    }
  ],

  travel: [
    { icon: "✈️", title: "By Air", text: "Nearest big airport is Delhi (DEL), about a 2 hour drive via NH-48, near Rewari. Jaipur (JAI) is the other option." },
    { icon: "🚗", title: "By Road", text: "The resort is on the Delhi–Jaipur highway (NH-48) at the 87 km milestone. Taxis from Delhi and Gurugram are easy to book." },
    { icon: "🌍", title: "From Abroad", text: "Coming from the US? Check your Indian e-visa or OCI early. February is cool, about 8–24°C, so bring a warm layer." }
  ],

  calendar: { title: "Mukul & Shruti's Wedding", startDate: "20270211", endDate: "20270213" },

  gallery: [
    { id: "sea-33", alt: "Mukul and Shruti, foreheads touching under an orange maple" },
    { id: "sea-21", alt: "Mukul lifting Shruti in a hug below the Space Needle" },
    { id: "sea-23", alt: "Shruti twirling with Mukul at the Space Needle" },
    { id: "sea-13", alt: "Walking hand in hand below the Space Needle" },
    { id: "sea-37", alt: "A warm hug under the autumn maple" },
    { id: "sea-50", alt: "Holding hands at sunset in Seattle" },
    { id: "sea-31", alt: "An embrace on the lawn by the Space Needle" },
    { id: "sea-47", alt: "A hug on a path of fallen autumn leaves" },
    { id: "sea-0", alt: "Sitting together by a mountain lake" },
    { id: "sea-4", alt: "Mukul and Shruti at Haystack Rock" },
    { id: "sea-16", alt: "Strolling on the grass at Seattle Center" },
    { id: "sea-28", alt: "A quiet moment under the Space Needle" },
    { id: "sea-35", alt: "Laughing together under the maple" },
    { id: "sea-55", alt: "Smiling together among autumn trees" },
    { id: "6979", alt: "Mukul and Shruti holding hands before a glowing moon" },
    { id: "6955", alt: "The couple with a bouquet of red and white roses" },
    { id: "6965", alt: "Mukul and Shruti holding hands, smiling" },
    { id: "6969", alt: "The couple posing in front of red balloons" },
    { id: "6993", alt: "The couple walking through a garden archway" },
    { id: "6972", alt: "Mukul and Shruti looking at each other" },
    { id: "6977", alt: "Holding hands in front of the moon backdrop" },
    { id: "6845", alt: "Mukul receiving tilak blessings at the roka" },
    { id: "6884", alt: "Shruti receiving blessings in a red chunni at the roka" },
    { id: "6962", alt: "The couple smiling with hands together" },
    { id: "6989", alt: "Full-length portrait in front of the moon" },
    { id: "6995", alt: "The couple strolling in the garden" },
    { id: "6971", alt: "Mukul and Shruti gazing at each other" },
    { id: "6944", alt: "The couple with a little one from the family" },
    { id: "6820", alt: "Mukul and Shruti seated together at the roka" },
    { id: "6987", alt: "Shruti and Mukul smiling side by side" }
  ],

  // Picked from Instagram (@shruti._1 and @its_mv33). Files are photos/<id>.jpg and photos/<id>-sm.jpg.
  // Used by SHAADIFLIX, MS Code, The Journey, Air Shaadi, Shaadi Quest and The Paint Studio.
  insta: {
    // Solo portraits: finally real "bride" and "groom" photos.
    bride: [
      { id: "ig-s-portrait", alt: "Shruti smiling on a windy Oregon beach" },
      { id: "ig-s-blossom", alt: "Shruti holding out a cherry blossom" },
      { id: "ig-s-uw", alt: "Shruti under the cherry blossoms at UW, Seattle" },
      { id: "ig-s-ruffle", alt: "Shruti in a white ruffle top" },
      { id: "ig-s-ferry", alt: "Shruti on a Seattle ferry" }
    ],
    groom: [
      { id: "ig-m-portrait", alt: "Mukul in a checked shirt" },
      { id: "ig-m-bandhgala", alt: "Mukul in a black bandhgala" },
      { id: "ig-m-haldi", alt: "Mukul in a yellow kurta" },
      { id: "ig-m-bike", alt: "Mukul on his motorbike at night" },
      { id: "ig-m-style", alt: "Mukul in a printed jacket" },
      { id: "ig-m-tulips", alt: "Mukul in the Skagit tulip fields" },
      { id: "ig-m-rainier", alt: "Mukul at Mount Rainier" }
    ],
    // Same place, two cameras: each of them shot the other at the same spot.
    trips: [
      { place: "Seattle Great Wheel", region: "Seattle, WA", s: "ig-s-wheel", m: "ig-m-wheel" },
      { place: "The Cascades in snow", region: "Washington", s: "ig-s-snow", m: "ig-m-snow" },
      { place: "Haystack Rock", region: "Oregon coast", s: "ig-s-oregon", m: "ig-m-oregon" },
      { place: "Gastown Steam Clock", region: "Vancouver, Canada", s: "ig-s-gastown", m: "ig-m-gastown" },
      { place: "Niagara Falls", region: "New York", s: "ig-s-niagara", m: "ig-m-niagara" },
      { place: "Paris Las Vegas", region: "Las Vegas, NV", s: "ig-s-vegas", m: "ig-m-vegas" },
      { place: "Valley of Fire", region: "Nevada", s: "ig-s-desert", m: "ig-m-desert" },
      { place: "Universal Studios", region: "Los Angeles, CA", s: "ig-s-universal", m: "ig-m-universal" }
    ]
  },

  // ===== SHAADIFLIX: pick the photos yourself =====
  // Photo names are the file names in photos/ without ".jpg" (see photos/photo-picker.jpg).
  shaadiflix: {
    // The moving background at the top of the home page, per profile. Shown in this order.
    hero: {
      // Every profile shows the same photos.
      bride:   ["sea-33", "cast-s-main", "sea-23", "6955", "sea-21", "ig-m-bandhgala", "ig-m-bike", "sea-13", "ig-s-uw"],
      groom:   "bride",
      friends: "bride",
      guest:   "bride"
    },
    // Framing for a background photo: which part stays in view ("left-right top-bottom").
    heroPos: { "sea-33": "50% 50%", "sea-21": "50% 38%", "cast-s-main": "50% 12%", "ig-m-bandhgala": "50% 4%", "sea-13": "50% 55%" },
    // Episodes (functions) per profile, in order. A profile can point at another list by name.
    // "art" picks the drawing: mayra, engagement, haldi, mehndi, sangeet, baraat, jaimala, phere.
    // The groom's side uses the bride's list for now. Give "groom" its own list later.
    events: {
      bride: [
        { day: "Thursday, 11 February 2027", short: "Thu, 11 Feb", items: [
          { id: "mayra", art: "mayra", name: "Mayra", hindi: "मायरा", icon: "🎁", time: "Morning · time TBA",
            colors: ["#f4a259", "#bc4b51"], note: "Mama ji arrives with gifts and blessings for the bride.", dress: "Pastel" },
          { id: "sangeet", art: "engagement", name: "Engagement & Sangeet", hindi: "सगाई · संगीत", icon: "💍", time: "Evening · time TBA",
            colors: ["#7b2cbf", "#c3195d"], note: "Rings first, then the dance floor. Bring your dancing shoes.", dress: "Glam" }
        ] },
        { day: "Friday, 12 February 2027", short: "Fri, 12 Feb", items: [
          { id: "haldi", art: "haldi", name: "Haldi", hindi: "हल्दी", icon: "🌼", time: "Morning · time TBA",
            colors: ["#f9c80e", "#f86624"], note: "A sunny ceremony full of turmeric, laughter and blessings.", dress: "Yellow" },
          { id: "wedding", art: "phere", name: "Wedding", hindi: "विवाह", icon: "🔥", time: "Evening · time TBA",
            colors: ["#d00000", "#6a040f"], note: "Baraat, jaimala and the seven sacred rounds.", dress: "Traditional" }
        ] }
      ],
      groom: "bride",
      friends: "bride"
    },
    // Cast tab. The first photo is the main cast photo; the rest show under "Behind the scenes".
    cast: {
      groom: [
        { id: "cast-m-main", alt: "Mukul at Mount Rainier in a white tee" },
        { id: "cast-m-1", alt: "Mukul by a lake with a yellow bridge" },
        { id: "cast-m-2", alt: "Mukul on the rocks above a canyon" },
        { id: "cast-m-3", alt: "Mukul on a cloudy beach" },
        { id: "cast-m-4", alt: "Mukul in a long coat by the sea" },
        { id: "cast-m-5", alt: "Mukul at Niagara Falls" },
        { id: "cast-m-6", alt: "Mukul in a yellow jacket at Mount Rainier" }
      ],
      bride: [
        { id: "cast-s-main", alt: "Shruti smiling in a black top" },
        { id: "ig-s-portrait", alt: "Shruti smiling on a windy Oregon beach" },
        { id: "ig-s-blossom", alt: "Shruti holding out a cherry blossom" },
        { id: "ig-s-uw", alt: "Shruti under the cherry blossoms at UW, Seattle" },
        { id: "ig-s-ruffle", alt: "Shruti in a white ruffle top" },
        { id: "ig-s-ferry", alt: "Shruti on a Seattle ferry" }
      ]
    },
    // Trailer music. "start" is the second to start from.
    // file: a song file in this site, e.g. "music/trailer.mp3". Used first, and always works.
    // youtube: a video id. Plays in a small YouTube player, but only if the owner allows embeds.
    //   hCsY8T0uBGA (T-Series) blocks embeds (error 150), so add the file to hear it.
    music: { file: "music/trailer.mp3", youtube: "hCsY8T0uBGA", start: 8, title: "Kahin To Hogi Woh · A.R. Rahman" },
    // Trailer length in seconds. The scenes share it equally, and the music fades out at the end.
    trailerLength: 29,
    // "Play Trailer": one photo and one line per scene, in order.
    trailer: [
      { photo: "6979",   line: "♪ Kahin To Hogi Woh ♪" },
      { photo: "6955",   line: "Two engineers. One Amazon office." },
      { photo: "6971",   line: "She was debugging code. He was debugging his feelings." },
      { photo: "6995",   line: "Badminton. Cycling. Late-night gaming." },
      { photo: "sea-13", line: "Then came Seattle…" },
      { photo: "sea-33", line: "Still FALLing for each other." },
      { photo: "sea-21", line: "He picked her up. Literally." },
      { photo: "6925",   line: "…and two families said YES." },
      { photo: "wa-26",  line: "From day one, to Seattle, to forever." },
      { photo: "6978",   line: "The Season Finale · 11 & 12 February 2027" }
    ]
  }
};
