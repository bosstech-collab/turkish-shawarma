/* ============================================================
   TURKISH SHAWARMA: all business details live in this one file.
   Anything set to null shows on the site as a marked placeholder.
   Replace null with the real value and the placeholder disappears.
   ============================================================ */
window.SHOP = {
  name: "Turkish Shawarma",
  currency: "Rs ",              // for example "€", "Rs " or "$"

  // CONTACT -------------------------------------------------
  phone: null,               // "+00 000 0000000"
  whatsapp: null,            // digits only with country code. Turns on "Send on WhatsApp"
  email: null,
  instagram: null,           // full link, "https://instagram.com/..."
  facebook: null,
  tiktok: null,

  // LOCATION ------------------------------------------------
  address: "Ramtlia Chowk, near Crust Pizza",   // "Street, area, city"
  mapLink: null,             // Google Maps share link
  hours: {                   // "11:00 to 23:00" or "Closed"
    Monday: null, Tuesday: null, Wednesday: null, Thursday: null,
    Friday: null, Saturday: null, Sunday: null
  },

  // ORDERING ------------------------------------------------
  orderTypes: ["Pickup", "Dine in"],   // add "Delivery" only if you deliver

  // Your own history: how it started, who cooks, what makes you proud.
  story: "You will find us at Ramtlia Chowk, near Crust Pizza. Our kitchen is built around one thing: meat turning beside the flame. We shave it where it has browned, lay it on warm bread with salad and pickle, and pour the sauce last. Watch the spit while you wait, choose your sauce and heat, and eat it while it is hot.",

  // MENU (sample dishes until the real menu arrives) ---------
  // price: a number such as 4.5, or null
  // img: file name inside /img. Replace the file to use your own photo.
  categories: [
    { id: "wraps",  name: "Wraps" },
    { id: "plates", name: "Plates and boxes" },
    { id: "sides",  name: "Sides and sauces" },
    { id: "sweet",  name: "Sweets and drinks" }
  ],
  menu: [
    { id: "chicken-wrap", cat: "wraps",  name: "Chicken shawarma wrap", desc: "Carved chicken, crisp leaves, tomato, pickle and garlic sauce in flatbread.", price: null, img: "classic.jpg", options: true, signature: true },
    { id: "beef-wrap",    cat: "wraps",  name: "Beef shawarma wrap",    desc: "Darker, deeper slices of beef with red onion, parsley and garlic sauce.", price: null, img: "beef.jpg", options: true },
    { id: "falafel-wrap", cat: "wraps",  name: "Falafel wrap",          desc: "Fried chickpea falafel with leaves, tomato and pickle. Meat free.", price: null, img: "falwrap.jpg", options: true, meatFree: true },
    { id: "plate",        cat: "plates", name: "Shawarma plate",        desc: "A pile of carved meat over rice, with salad, pickle and sauce.", price: null, img: "plate.jpg", options: true },
    { id: "box",          cat: "plates", name: "Shawarma box",          desc: "Meat, fries and salad packed together, made to eat on the move.", price: null, img: "box.jpg", options: true },
    { id: "fries",        cat: "sides",  name: "Fries",                 desc: "Golden fries in a cup, ready for dipping.", price: null, img: "fries.jpg", meatFree: true },
    { id: "falafel",      cat: "sides",  name: "Falafel",               desc: "Crisp outside, green with herbs inside, served with a dip.", price: null, img: "falafel.jpg", meatFree: true },
    { id: "hummus",       cat: "sides",  name: "Hummus and bread",      desc: "Smooth chickpea and tahini, olive oil, paprika and flatbread.", price: null, img: "hummus.jpg", meatFree: true },
    { id: "salad",        cat: "sides",  name: "Shepherd salad",        desc: "Tomato, cucumber, red onion, olives and white cheese.", price: null, img: "salad.jpg", meatFree: true },
    { id: "sauces",       cat: "sides",  name: "Three sauces",          desc: "Garlic, chilli and tahini, side by side.", price: null, img: "sauces.jpg" },
    { id: "baklava",      cat: "sweet",  name: "Pistachio baklava",     desc: "Thin pastry layers, pistachio and syrup.", price: null, img: "baklava.jpg" },
    { id: "ayran",        cat: "sweet",  name: "Ayran",                 desc: "Cold salted yoghurt drink with a foamy top.", price: null, img: "ayran.jpg" },
    { id: "tea",          cat: "sweet",  name: "Turkish tea",           desc: "Black tea in a tulip glass, sugar on the side.", price: null, img: "tea.jpg" }
  ],
  sauces: ["Garlic", "Chilli", "Tahini", "No sauce"],
  heat: ["Mild", "Medium", "Hot"],

  // DEALS (sample combos, no discount is promised) -----------
  deals: [
    { id: "deal-solo",   name: "The solo",   desc: "One wrap, one fries, one ayran.", price: null, img: "combo1.jpg" },
    { id: "deal-plate",  name: "The sit-down", desc: "One shawarma plate, one shepherd salad, one tea.", price: null, img: "combo2.jpg" },
    { id: "deal-family", name: "The table",  desc: "Two boxes, one fries, one falafel, three sauces.", price: null, img: "combo3.jpg" }
  ],

  // REVIEWS: only real ones. { name: "", text: "", source: "Google" }
  reviews: [],

  // FAQ: a: null shows a placeholder answer ------------------
  faq: [
    { q: "How do I order?", a: "Add dishes to your order, choose pickup or dine in, then send it to us in one message. You will see the full list before anything is sent." },
    { q: "Can I choose my sauce and heat?", a: "Yes. Tap the photo of any wrap, plate or box and pick the sauce and the heat before you add it." },
    { q: "Do you have something without meat?", a: "The falafel wrap, falafel, hummus, fries and shepherd salad are all made without meat." },
    { q: "Where are you?", a: "At Ramtlia Chowk, near Crust Pizza." },
    { q: "What comes inside the signature wrap?", a: "Carved chicken, crisp leaves, tomato, pickle, onion, parsley and garlic sauce, rolled in warm flatbread. Leave a note with your order if you want something taken out." },
    { q: "Which sauce should I pick?", a: "Garlic is cool and creamy, chilli brings the heat, and tahini is nutty and mild. If you cannot decide, order the three sauces and try them all." },
    { q: "What should I order for a group?", a: "Look at The table in our combos: two boxes, fries, falafel and three sauces to share." },
    { q: "Is the meat halal?", a: null },
    { q: "Do you deliver?", a: null },
    { q: "I have a food allergy. What should I do?", a: "Wheat, sesame, milk and nuts are used in several dishes. Write your allergy in the order notes and check with our staff before you eat." },
    { q: "How can I pay?", a: null }
  ]
};
