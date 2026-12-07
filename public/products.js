/* ============ Creative Creations: product catalogue (shared by the shop and admin) ============ */

/* ---------- SHOP SETTINGS: edit these ---------- */
// Your WhatsApp number in international format, digits only. Orders are sent here.
const WHATSAPP_NUMBER = "923264029551";
const DELIVERY_FEE = 250;    // delivery charge added to every order
// Products below are the built-in catalogue. Prices, names, descriptions and photos
// can be changed from the admin panel (/admin.html); those changes override these values.
/* ----------------------------------------------- */

const fmt = n => "Rs " + n.toLocaleString("en-PK");

const METALS = {
  gold:   { label: "Gold tone",   grad: "linear-gradient(100deg,#a87a2c,#f6dc94 45%,#b98d3d 70%,#f1d99a)", stroke: "#c9a24d", bg: "art-blush", add: 0 },
  rose:   { label: "Rose gold tone",  grad: "linear-gradient(100deg,#b0705a,#f4c6b0 45%,#c0806a 70%,#f0c0aa)", stroke: "#cf9580", bg: "art-blush", add: 0 },
  silver: { label: "Silver tone", grad: "linear-gradient(100deg,#80858a,#f2f4f5 45%,#9a9fa4 70%,#e8eaec)", stroke: "#a9adb2", bg: "art-silver", add: 0 },
};
const FONTS = {
  script:  { label: "Script",  css: "'Great Vibes', cursive" },
  classic: { label: "Classic", css: "'Cormorant Garamond', serif", weight: 700 },
  modern:  { label: "Modern",  css: "'Jost', sans-serif", weight: 500 },
  arabic:  { label: "Arabic",  css: "'Amiri', serif", weight: 700 },
};
const CERT_THEMES = {
  emerald: { label: "Emerald & Gold", bg: "#0f3d33", paper: "#fbf7ef", ink: "#0f3d33", accent: "#b98d3d" },
  ivory:   { label: "Ivory & Gold",   bg: "#f4ecdd", paper: "#fffdf7", ink: "#5b4520", accent: "#b98d3d" },
  blush:   { label: "Blush Floral",   bg: "#f3e1dc", paper: "#fff8f5", ink: "#7a3e4a", accent: "#c98a8a" },
  royal:   { label: "Royal Navy",     bg: "#14213d", paper: "#fbf7ef", ink: "#14213d", accent: "#c9a24d" },
};

const FLOWERS = [["red", "Red rose petals"], ["pink", "Pink petals"], ["white", "White baby's breath"], ["own", "My own flowers", 500]];

const PRODUCTS = [
  /* --- Resin jewellery --- */
  { id: 1, type: "photo", cat: "jewellery", name: "Preserved Flower Heart Pendant", price: 1800, badge: "Bestseller", icon: "💖",
    desc: "A heart-shaped resin pendant filled with real pressed petals, on a fine chain. Every piece is unique.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS }, { k: "chain", label: "Chain", kind: "opts", choices: [["gold", "Gold tone"], ["silver", "Silver tone"]] },
      { k: "initial", label: "Initial inside", kind: "text", max: 2, hint: "Optional" }], def: { flowers: "red", chain: "gold" } },
  { id: 2, type: "photo", cat: "jewellery", name: "Real Flower Resin Earrings", price: 1500, badge: "New", icon: "🌸",
    desc: "Statement earrings with real daisies set in resin, framed in an oxidised antique finish.",
    fields: [{ k: "flowers", label: "Flower colour", kind: "opts", choices: [["pink", "Pink"], ["blue", "Blue"], ["yellow", "Yellow"], ["mix", "Assorted"]] },
      { k: "frame", label: "Frame", kind: "opts", choices: [["oxidised", "Oxidised silver"], ["gold", "Gold tone"]] }], def: { flowers: "pink", frame: "oxidised" } },
  { id: 3, type: "photo", cat: "jewellery", name: "Bridal Flower Jhumka Set", price: 3500, badge: "Bridal", icon: "🌺",
    desc: "Gold-tone jhumkas with pearls and preserved flowers. Use your own wedding flowers for a keepsake you can wear.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: [["red", "Red & white roses"], ["pink", "Pink roses"], ["own", "My wedding flowers", 500]] },
      { k: "name", label: "Name inside", kind: "text", max: 12, hint: "Optional" }], def: { flowers: "red" } },
  { id: 4, type: "necklace", cat: "jewellery", name: "Signature Name Necklace", price: 2500,
    desc: "Your name, or the name of someone you love, cut in a flowing script on a delicate chain.", def: { text: "Ayesha", metal: "gold", font: "script" } },

  /* --- Resin décor --- */
  { id: 5, type: "photo", cat: "decor", name: "Preserved Rose Resin Tray", price: 2800, badge: "Bestseller", icon: "🌹",
    desc: "An oval resin tray with a real preserved rose and gold flakes. Lovely for jewellery, keys or a vanity.",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["S", "Small oval"], ["L", "Large oval", 1200]] }, { k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS },
      { k: "name", label: "Name in gold", kind: "text", max: 16, hint: "Optional" }], def: { size: "S", flowers: "red" } },
  { id: 6, type: "photo", cat: "decor", name: "Rose Resin Paperweight", price: 1500, icon: "🌷",
    desc: "A round resin paperweight with a preserved rose and gold leaf. A thoughtful desk gift.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS }, { k: "name", label: "Name or date", kind: "text", max: 16, hint: "Optional" }], def: { flowers: "red" } },
  { id: 7, type: "photo", cat: "decor", name: "Three-Tier Resin Cake Stand", price: 6500, icon: "🎂",
    desc: "A three-tier resin stand with gold flakes and gilded edges, made for dessert tables, weddings and Eid.",
    fields: [{ k: "colour", label: "Colour", kind: "opts", choices: [["red", "Red & gold"], ["emerald", "Emerald & gold"], ["white", "White & gold"], ["pink", "Pink & gold"]] }], def: { colour: "red" } },
  { id: 8, type: "photo", cat: "decor", name: "Resin Name Keychain", price: 800, icon: "🔑",
    desc: "Your initial or name cast in resin with gold flakes. A small gift with a personal touch.",
    fields: [{ k: "name", label: "Name / initials", kind: "text", max: 10 }, { k: "colour", label: "Colour", kind: "opts", choices: [["clear", "Clear & gold"], ["pink", "Pink"], ["blue", "Blue"], ["purple", "Purple"]] }],
    def: { name: "", colour: "clear" } },
  { id: 9, type: "wall", cat: "decor", name: "Mashallah Resin Name Plaque", price: 3900, badge: "New",
    desc: "A resin plaque for your entrance, with your family name under Mashallah calligraphy.", def: { text: "Bait-ul-Sheikh", theme: "emerald", arabic: "مَا شَاءَ ٱللَّٰهُ" } },

  /* --- Bouquets & hampers --- */
  { id: 10, type: "photo", cat: "gifts", name: "Chocolate & Flower Bouquet Box", price: 2500, badge: "Bestseller", icon: "💐",
    desc: "A box of Dairy Milk chocolates topped with flowers and ribbon. No chocolates, no friendship!",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["S", "Small"], ["M", "Medium", 1000], ["L", "Large", 2000]] },
      { k: "flowers", label: "Flower colours", kind: "opts", choices: [["purple", "Purple & white"], ["red", "Red"], ["pink", "Pink"]] },
      { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "S", flowers: "purple" } },
  { id: 11, type: "photo", cat: "gifts", name: "Chocolate Candy Wrap", price: 1800, icon: "🍫",
    desc: "Dairy Milk bars wrapped like a giant candy, with a ribbon and a photo or note inside.",
    fields: [{ k: "size", label: "Chocolates", kind: "opts", choices: [["6", "6 bars"], ["10", "10 bars", 900]] },
      { k: "ribbon", label: "Wrap colour", kind: "opts", choices: [["lilac", "Lilac"], ["pink", "Pink"], ["red", "Red"], ["black", "Black"]] },
      { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "6", ribbon: "lilac" } },
  { id: 12, type: "photo", cat: "gifts", name: "Sorry Chocolate & Rose Bouquet", price: 3200, icon: "🌹",
    desc: "Roses and chocolates with a \"Sorry\" box: the sweetest way to make up.",
    fields: [{ k: "roses", label: "Roses", kind: "opts", choices: [["red", "Red"], ["pink", "Pink"], ["white", "White"]] },
      { k: "word", label: "Word on the box", kind: "text", max: 14, hint: "e.g. Sorry, Love you" }, { k: "msg", label: "Card message", kind: "area", hint: "Optional" }],
    def: { roses: "red", word: "SORRY" } },
  { id: 13, type: "photo", cat: "gifts", name: "Surprise Snack Box", price: 2200, icon: "🎁",
    desc: "A clear gift box packed with snacks, chocolates and a personal note: a fun surprise for any occasion.",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["M", "Medium"], ["L", "Large", 800]] },
      { k: "name", label: "Recipient's name", kind: "text", max: 14 }, { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "M", name: "" } },
  { id: 14, type: "gift", cat: "gifts", name: "Eid Gift Hamper", price: 4500,
    desc: "A personalised Eid hamper with chocolates, treats and a name keepsake, wrapped and ready to give.", def: { text: "Ibrahim", metal: "gold" } },

  /* --- Nikah & wedding --- */
  { id: 15, type: "photo", cat: "nikah", name: "Wedding Flower Preservation", price: 3000, badge: "Keepsake", icon: "🌼",
    desc: "Send us the flowers from your nikah, barat or bridal bouquet and we'll preserve them in resin forever.",
    fields: [{ k: "keepsake", label: "Keepsake", kind: "opts", choices: [["weight", "Round paperweight"], ["tray", "Oval tray", 1300], ["plaque", "Name plaque", 2000]] },
      { k: "name", label: "Names & date", kind: "text", max: 30, hint: "Optional" }, { k: "notes", label: "About your flowers", kind: "area", hint: "We'll arrange pickup or courier on WhatsApp" }],
    def: { keepsake: "weight" } },
  { id: 16, type: "ringplate", cat: "nikah", name: "Nikah Ring Plate", price: 2500, badge: "New",
    desc: "A resin ring platter for your nikah or engagement, with your names and date in gold.", def: { a: "Ahmed", b: "Fatima", date: "2026-04-12", theme: "white" } },
  { id: 17, type: "cert", cat: "nikah", name: "Luxury Framed Nikah Certificate", price: 6500, badge: "Bestseller",
    desc: "A printed Nikah certificate on textured paper in a gold frame: a keepsake of your marriage.", def: { groom: "Ahmed Raza", bride: "Fatima Khan", date: "2026-04-12", theme: "emerald", format: "Framed A3" } },
  { id: 18, type: "cert", cat: "nikah", name: "Floral Nikah Nama Keepsake", price: 4200,
    desc: "A softer blush design with floral borders. Choose framed, unframed or a printable digital file.", def: { groom: "Hamza Ali", bride: "Zainab Noor", date: "2026-02-20", theme: "blush", format: "Unframed A3" } },
  { id: 19, type: "cert", cat: "nikah", name: "Digital Nikah Certificate", price: 1500, badge: "Instant",
    desc: "A high-resolution PDF sent to your WhatsApp, ready to print anywhere.", def: { groom: "Bilal Ahmed", bride: "Sana Iqbal", date: "2026-06-01", theme: "royal", format: "Digital PDF" } },
];
const PLATES = { white: { label: "White & gold", bg: "radial-gradient(circle at 35% 30%,#fff,#f3ece0 60%,#e6d9c2)" },
  pink: { label: "Pink & gold", bg: "radial-gradient(circle at 35% 30%,#fff3f3,#f4cfd2 60%,#e3a9b0)" },
  emerald: { label: "Emerald & gold", bg: "radial-gradient(circle at 35% 30%,#2f7a68,#0f3d33 70%)" } };

const UR_NAMES = {
  1: "پھولوں والا ہارٹ پینڈنٹ", 2: "اصلی پھولوں والے ریزن جھمکے", 3: "برائیڈل پھولوں والا جھمکا سیٹ", 4: "سگنیچر نام والا ہار",
  5: "گلاب والی ریزن ٹرے", 6: "گلاب والا ریزن پیپر ویٹ", 7: "تین منزلہ ریزن کیک اسٹینڈ", 8: "ریزن نام والی کی چین", 9: "ماشاءاللہ ریزن نیم پلیٹ",
  10: "چاکلیٹ اور پھولوں کا باکس", 11: "چاکلیٹ کینڈی ریپ", 12: "سوری چاکلیٹ اور گلاب بکے", 13: "سرپرائز اسنیک باکس", 14: "عید گفٹ ہیمپر",
  15: "شادی کے پھول محفوظ کروائیں", 16: "نکاح رنگ پلیٹ", 17: "لگژری فریم شدہ نکاح نامہ", 18: "پھولوں والا نکاح نامہ", 19: "ڈیجیٹل نکاح نامہ",
};

const CERT_FORMAT_PRICES = {
  luxury:   { "Digital PDF": 1800, "Unframed A3": 4500, "Framed A3": 6500 },
  standard: { "Digital PDF": 1500, "Unframed A3": 4200, "Framed A3": 6200 },
};
const CATS = { jewellery: "Resin Jewellery", nikah: "Nikah & Wedding", decor: "Resin Décor", gifts: "Bouquets & Hampers" };

PRODUCTS.forEach(p => { p.ur = UR_NAMES[p.id]; p.images = []; p.builtin = true; });

/* ---------- Admin changes (catalog.json from /api/catalog) ---------- */
// Fields the admin panel can change on any product.
const EDITABLE = ["name", "nameUr", "cat", "price", "was", "badge", "desc", "descUr", "images", "hidden", "icon"];
// Personalisation options offered on products added from the admin panel.
const NEW_PRODUCT_FIELDS = [
  { k: "name", label: "Name / text to add", kind: "text", max: 30, hint: "Optional" },
  { k: "notes", label: "Special requests", kind: "area", hint: "Optional" },
];
function applyCatalog(catalog) {
  for (const item of (catalog && catalog.items) || []) {
    let p = PRODUCTS.find(x => x.id === item.id);
    if (!p) {
      p = { id: item.id, type: "photo", cat: "gifts", name: "", price: 0, desc: "", icon: "🎁", images: [],
        fields: NEW_PRODUCT_FIELDS, def: {}, builtin: false };
      PRODUCTS.push(p);
    }
    EDITABLE.forEach(k => { if (item[k] !== undefined && !(k === "icon" && !item[k])) p[k] = item[k]; });
    if (item.nameUr) p.ur = item.nameUr;
    if (!p.ur) p.ur = p.name;
  }
}
