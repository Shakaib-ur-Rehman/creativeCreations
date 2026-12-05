/* ============ Creative Creations: store logic ============ */

/* ---------- SHOP SETTINGS: edit these ---------- */
// Your WhatsApp number in international format, digits only. Orders are sent here.
const WHATSAPP_NUMBER = "923264029551";
const FREE_SHIP = 5000;      // free delivery above this amount
const DELIVERY_FEE = 250;    // delivery charge below it
// Product photos live in the images/ folder and are listed on each product below (photos: [...]).
// NOTE: prices below are placeholders. Update them to your real prices.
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

const IMG = f => "images/" + f;
const FLOWERS = [["red", "Red rose petals"], ["pink", "Pink petals"], ["white", "White baby's breath"], ["own", "My own flowers", 500]];

const PRODUCTS = [
  /* --- Resin jewellery --- */
  { id: 1, type: "photo", cat: "jewellery", name: "Preserved Flower Heart Pendant", price: 1800, badge: "Bestseller", photos: [IMG("heart-flower-pendant.jpg")],
    desc: "A heart-shaped resin pendant filled with real pressed petals, on a fine chain. Every piece is unique.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS }, { k: "chain", label: "Chain", kind: "opts", choices: [["gold", "Gold tone"], ["silver", "Silver tone"]] },
      { k: "initial", label: "Initial inside", kind: "text", max: 2, hint: "Optional" }], def: { flowers: "red", chain: "gold" } },
  { id: 2, type: "photo", cat: "jewellery", name: "Real Flower Resin Earrings", price: 1500, badge: "New", photos: [IMG("flower-resin-earrings.jpg")],
    desc: "Statement earrings with real daisies set in resin, framed in an oxidised antique finish.",
    fields: [{ k: "flowers", label: "Flower colour", kind: "opts", choices: [["pink", "Pink"], ["blue", "Blue"], ["yellow", "Yellow"], ["mix", "Assorted"]] },
      { k: "frame", label: "Frame", kind: "opts", choices: [["oxidised", "Oxidised silver"], ["gold", "Gold tone"]] }], def: { flowers: "pink", frame: "oxidised" } },
  { id: 3, type: "photo", cat: "jewellery", name: "Bridal Flower Jhumka Set", price: 3500, badge: "Bridal", photos: [IMG("bridal-flower-jhumka.jpg")],
    desc: "Gold-tone jhumkas with pearls and preserved flowers. Use your own wedding flowers for a keepsake you can wear.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: [["red", "Red & white roses"], ["pink", "Pink roses"], ["own", "My wedding flowers", 500]] },
      { k: "name", label: "Name inside", kind: "text", max: 12, hint: "Optional" }], def: { flowers: "red" } },
  { id: 4, type: "necklace", cat: "jewellery", name: "Signature Name Necklace", price: 2500,
    desc: "Your name, or the name of someone you love, cut in a flowing script on a delicate chain.", def: { text: "Ayesha", metal: "gold", font: "script" } },

  /* --- Resin décor --- */
  { id: 5, type: "photo", cat: "decor", name: "Preserved Rose Resin Tray", price: 2800, badge: "Bestseller", photos: [IMG("rose-resin-tray.jpg")],
    desc: "An oval resin tray with a real preserved rose and gold flakes. Lovely for jewellery, keys or a vanity.",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["S", "Small oval"], ["L", "Large oval", 1200]] }, { k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS },
      { k: "name", label: "Name in gold", kind: "text", max: 16, hint: "Optional" }], def: { size: "S", flowers: "red" } },
  { id: 6, type: "photo", cat: "decor", name: "Rose Resin Paperweight", price: 1500, photos: [IMG("rose-resin-paperweight.jpg")],
    desc: "A round resin paperweight with a preserved rose and gold leaf. A thoughtful desk gift.",
    fields: [{ k: "flowers", label: "Flowers", kind: "opts", choices: FLOWERS }, { k: "name", label: "Name or date", kind: "text", max: 16, hint: "Optional" }], def: { flowers: "red" } },
  { id: 7, type: "photo", cat: "decor", name: "Three-Tier Resin Cake Stand", price: 6500, photos: [IMG("resin-cake-stand.jpg")],
    desc: "A three-tier resin stand with gold flakes and gilded edges, made for dessert tables, weddings and Eid.",
    fields: [{ k: "colour", label: "Colour", kind: "opts", choices: [["red", "Red & gold"], ["emerald", "Emerald & gold"], ["white", "White & gold"], ["pink", "Pink & gold"]] }], def: { colour: "red" } },
  { id: 8, type: "photo", cat: "decor", name: "Resin Name Keychain", price: 800, photos: [IMG("resin-name-letters.jpg")],
    desc: "Your initial or name cast in resin with gold flakes. A small gift with a personal touch.",
    fields: [{ k: "name", label: "Name / initials", kind: "text", max: 10 }, { k: "colour", label: "Colour", kind: "opts", choices: [["clear", "Clear & gold"], ["pink", "Pink"], ["blue", "Blue"], ["purple", "Purple"]] }],
    def: { name: "", colour: "clear" } },
  { id: 9, type: "wall", cat: "decor", name: "Mashallah Resin Name Plaque", price: 3900, badge: "New",
    desc: "A resin plaque for your entrance, with your family name under Mashallah calligraphy.", def: { text: "Bait-ul-Sheikh", theme: "emerald", arabic: "مَا شَاءَ ٱللَّٰهُ" } },

  /* --- Bouquets & hampers --- */
  { id: 10, type: "photo", cat: "gifts", name: "Chocolate & Flower Bouquet Box", price: 2500, badge: "Bestseller", photos: [IMG("chocolate-flower-box.jpg")],
    desc: "A box of Dairy Milk chocolates topped with flowers and ribbon. No chocolates, no friendship!",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["S", "Small"], ["M", "Medium", 1000], ["L", "Large", 2000]] },
      { k: "flowers", label: "Flower colours", kind: "opts", choices: [["purple", "Purple & white"], ["red", "Red"], ["pink", "Pink"]] },
      { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "S", flowers: "purple" } },
  { id: 11, type: "photo", cat: "gifts", name: "Chocolate Candy Wrap", price: 1800, photos: [IMG("chocolate-candy-wrap.jpg")],
    desc: "Dairy Milk bars wrapped like a giant candy, with a ribbon and a photo or note inside.",
    fields: [{ k: "size", label: "Chocolates", kind: "opts", choices: [["6", "6 bars"], ["10", "10 bars", 900]] },
      { k: "ribbon", label: "Wrap colour", kind: "opts", choices: [["lilac", "Lilac"], ["pink", "Pink"], ["red", "Red"], ["black", "Black"]] },
      { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "6", ribbon: "lilac" } },
  { id: 12, type: "photo", cat: "gifts", name: "Sorry Chocolate & Rose Bouquet", price: 3200, photos: [IMG("sorry-chocolate-bouquet.jpg")],
    desc: "Roses and chocolates with a \"Sorry\" box: the sweetest way to make up.",
    fields: [{ k: "roses", label: "Roses", kind: "opts", choices: [["red", "Red"], ["pink", "Pink"], ["white", "White"]] },
      { k: "word", label: "Word on the box", kind: "text", max: 14, hint: "e.g. Sorry, Love you" }, { k: "msg", label: "Card message", kind: "area", hint: "Optional" }],
    def: { roses: "red", word: "SORRY" } },
  { id: 13, type: "photo", cat: "gifts", name: "Surprise Snack Box", price: 2200, photos: [IMG("surprise-snack-box.jpg")],
    desc: "A clear gift box packed with snacks, chocolates and a personal note: a fun surprise for any occasion.",
    fields: [{ k: "size", label: "Size", kind: "opts", choices: [["M", "Medium"], ["L", "Large", 800]] },
      { k: "name", label: "Recipient's name", kind: "text", max: 14 }, { k: "msg", label: "Card message", kind: "area", hint: "Optional" }], def: { size: "M", name: "" } },
  { id: 14, type: "gift", cat: "gifts", name: "Eid Gift Hamper", price: 4500,
    desc: "A personalised Eid hamper with chocolates, treats and a name keepsake, wrapped and ready to give.", def: { text: "Ibrahim", metal: "gold" } },

  /* --- Nikah & wedding --- */
  { id: 15, type: "photo", cat: "nikah", name: "Wedding Flower Preservation", price: 3000, badge: "Keepsake", photos: [IMG("rose-resin-paperweight.jpg"), IMG("rose-resin-tray.jpg")],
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

/* ---------- Storage (may be unavailable) ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let state = { filter: "all", search: "", sort: "featured" };
let current = null, config = {}, qty = 1, view = "design";
let cart = store.get("cc_cart2", []).filter(it => PRODUCTS.some(p => p.id === it.id));
let lang = store.get("cc_lang", "en");

/* ---------- Urdu ---------- */
const UR = {
  "✦ Photo of our previous work. Yours is handmade to your choices.": "✦ ہمارے پچھلے کام کی تصویر۔ آپ کی چیز آپ کی پسند کے مطابق ہاتھ سے بنے گی۔",
  "✦ Live preview: your piece is handmade to match": "✦ لائیو پریویو: آپ کی چیز اسی کے مطابق ہاتھ سے بنے گی",
  "Resin Jewellery": "ریزن جیولری", "Resin Décor": "ریزن ڈیکور", "Bouquets & Hampers": "بکے اور ہیمپرز",
  "Handmade to order": "آرڈر پر ہاتھ سے تیار", "Details confirmed on WhatsApp": "واٹس ایپ پر تفصیل کی تصدیق",
  "Flowers": "پھول", "Chain": "چین", "Initial inside": "اندر حرف", "Flower colour": "پھولوں کا رنگ", "Frame": "فریم",
  "Name inside": "اندر نام", "Name in gold": "سنہری نام", "Name or date": "نام یا تاریخ", "Colour": "رنگ", "Name / initials": "نام / حروف",
  "Flower colours": "پھولوں کے رنگ", "Card message": "کارڈ کا پیغام", "Chocolates": "چاکلیٹس", "Wrap colour": "ریپ کا رنگ", "Roses": "گلاب",
  "Word on the box": "باکس پر لفظ", "e.g. Sorry, Love you": "مثلاً Sorry، Love you", "Keepsake": "یادگار", "Names & date": "نام اور تاریخ",
  "About your flowers": "آپ کے پھولوں کے بارے میں", "We'll arrange pickup or courier on WhatsApp": "پک اپ یا کورئیر واٹس ایپ پر طے کریں گے", "Plate colour": "پلیٹ کا رنگ",
  "Red rose petals": "سرخ گلاب کی پتیاں", "Pink petals": "گلابی پتیاں", "White baby's breath": "سفید بےبیز بریتھ", "My own flowers": "میرے اپنے پھول",
  "Gold tone": "گولڈ ٹون", "Silver tone": "سلور ٹون", "Pink": "گلابی", "Blue": "نیلا", "Yellow": "پیلا", "Assorted": "ملے جلے", "Oxidised silver": "آکسیڈائزڈ سلور",
  "Red & white roses": "سرخ و سفید گلاب", "Pink roses": "گلابی گلاب", "My wedding flowers": "میری شادی کے پھول", "Small oval": "چھوٹی بیضوی", "Large oval": "بڑی بیضوی",
  "Red & gold": "سرخ و سنہری", "Emerald & gold": "زمردی و سنہری", "White & gold": "سفید و سنہری", "Pink & gold": "گلابی و سنہری", "Clear & gold": "شفاف و سنہری",
  "Purple": "جامنی", "Small": "چھوٹا", "Medium": "درمیانہ", "Large": "بڑا", "Purple & white": "جامنی و سفید", "Red": "سرخ", "White": "سفید",
  "6 bars": "6 چاکلیٹس", "10 bars": "10 چاکلیٹس", "Lilac": "لائلک", "Black": "سیاہ", "Round paperweight": "گول پیپر ویٹ", "Oval tray": "بیضوی ٹرے", "Name plaque": "نیم پلیٹ",
  "Personalise ✦": "پرسنلائز کریں ✦", "No products match your search.": "آپ کی تلاش سے کوئی چیز نہیں ملی۔",
  "Personalised Jewellery": "ذاتی نوعیت کے زیورات", "Nikah & Wedding": "نکاح اور شادی", "Islamic Décor": "اسلامی سجاوٹ", "Gift Sets": "گفٹ سیٹس",
  "reviews": "ریویوز", "Your text": "آپ کا نام / متن", "Max 12 characters": "زیادہ سے زیادہ 12 حروف", "Max 14 characters": "زیادہ سے زیادہ 14 حروف",
  "Font": "فونٹ", "Metal": "دھات", "Chain length": "چین کی لمبائی", "His initial": "دولہا کا حرف", "Her initial": "دلہن کا حرف",
  "Inside engraving": "اندرونی کندہ کاری", "Optional": "اختیاری", "His size": "دولہا کا سائز", "Her size": "دلہن کا سائز",
  "Engraving": "کندہ کاری", "Groom's name": "دولہا کا نام", "Bride's name": "دلہن کا نام", "Nikah date": "نکاح کی تاریخ",
  "Design theme": "ڈیزائن تھیم", "Format": "فارمیٹ", "Witnesses, Wali & Mahr details": "گواہان، ولی اور حق مہر کی تفصیل",
  "Family name / dedication": "خاندان کا نام / انتساب", "Background": "پس منظر", "Size": "سائز", "Recipient's name": "وصول کنندہ کا نام",
  "Metal for jewellery": "زیور کی دھات", "Gift message": "تحفے کا پیغام", "Your design": "آپ کا ڈیزائن", "Photo": "تصویر",
  "Order now, receive your <b>digital file within 48 hours</b>": "ابھی آرڈر کریں، <b>48 گھنٹوں میں ڈیجیٹل فائل</b> حاصل کریں",
  "Order today, arrives": "آج آرڈر کریں، پہنچے گا", "Free proof on WhatsApp": "واٹس ایپ پر مفت پروف",
  "away from": "مزید، اور", "free delivery": "مفت ڈیلیوری", "You're": "صرف", "You've unlocked": "آپ کو مل گئی",
  "Your bag is empty": "آپ کا بیگ خالی ہے", "Find something made just for you.": "اپنے لیے کچھ خاص تلاش کریں۔",
  "Remove": "ہٹائیں", "Qty": "تعداد", "Gift note": "گفٹ نوٹ", "added to your bag": "بیگ میں شامل ہو گیا",
  "Delivery details": "ڈیلیوری کی تفصیل", "Full name": "پورا نام", "Phone / WhatsApp": "فون / واٹس ایپ", "City": "شہر",
  "Full address": "مکمل پتہ", "Payment": "ادائیگی", "Cash on delivery": "کیش آن ڈیلیوری", "Bank transfer": "بینک ٹرانسفر",
  "Order notes": "آرڈر کے بارے میں ہدایات", "Review order": "آرڈر دیکھیں", "← Back to bag": "→ بیگ پر واپس",
  "Confirm your order": "اپنا آرڈر کنفرم کریں", "Send order on WhatsApp": "واٹس ایپ پر آرڈر بھیجیں",
  "Copy order details": "آرڈر کی تفصیل کاپی کریں", "Copied!": "کاپی ہو گیا!", "← Edit details": "→ تفصیل تبدیل کریں",
  "Subtotal": "ذیلی رقم", "Delivery": "ڈیلیوری", "Total": "کل رقم", "Free": "مفت",
  "WhatsApp will open with your order ready to send. We'll reply with your design proof and confirmation.": "واٹس ایپ پر آپ کا آرڈر تیار ہو گا، بس بھیج دیں۔ ہم ڈیزائن پروف اور تصدیق کے ساتھ جواب دیں گے۔",
};
const t = s => lang === "ur" ? (UR[s] || s) : s;
const pname = p => lang === "ur" ? p.ur : p.name;
PRODUCTS.forEach(p => { p.ur = UR_NAMES[p.id]; p.photos = p.photos || []; });

// Static page text: [selector, Urdu HTML for each match in order] (null = keep English)
const UR_STATIC = [
  [".announce-track", [`<span>✦ پورے پاکستان میں ڈیلیوری</span><span>✦ اصلی پھولوں اور ریزن سے ہاتھ سے تیار</span><span>✦ کسٹم آرڈرز قبول کیے جاتے ہیں</span><span>✦ واٹس ایپ پر آرڈر کریں: 0326 4029551</span>`]],
  ["#nav a", ["تمام اشیاء", "ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی", "ہماری کہانی"]],
  [".hero .eyebrow", ["ہاتھ سے تیار · اصلی پھول · آپ کی پسند کے مطابق"]],
  [".hero h1", ["اصلی پھول،<br><em>ہمیشہ کے لیے محفوظ۔</em>"]],
  [".hero-sub", ["اصلی پھولوں والی ریزن جیولری اور یادگاریں، چاکلیٹ بکے، سرپرائز باکس اور خاص نکاح نامے: آرڈر پر ہاتھ سے تیار، پورے پاکستان میں ڈیلیوری۔"]],
  [".hero-ctas a", ["کلیکشن دیکھیں", "شادی کے پھول محفوظ کروائیں"]],
  [".hero-stats strong", [null, "اصلی", "پورا پاکستان"]],
  [".hero-stats span", ["ہاتھ سے تیار", "محفوظ کیے گئے پھول", "ڈیلیوری"]],
  [".hero-photo p", ["پھولوں والا ہارٹ پینڈنٹ"]],
  [".trust b", ["آرڈر پر تیار", "اصلی پھول", "پہلے ڈیزائن کی تصدیق", "پورے پاکستان میں ڈیلیوری"]],
  [".trust small", ["نام، تاریخیں اور آپ کے رنگ", "ریزن میں محفوظ", "واٹس ایپ پر تفصیل کی تصدیق", "آپ کے دروازے تک"]],
  [".categories .eyebrow", ["کیٹیگری کے لحاظ سے خریدیں"]],
  [".categories h2", ["ہر <em>خوبصورت لمحے</em> کے لیے کچھ خاص"]],
  [".cat h3", ["ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی"]],
  [".cat > span", ["پینڈنٹ · جھمکے · بالیاں", "ٹرے · کیک اسٹینڈ · کی چین", "چاکلیٹ · گلاب · سرپرائز باکس", "نکاح نامے · رنگ پلیٹ · پھولوں کی یادگار"]],
  [".shop .eyebrow", ["ہماری کلیکشن"]],
  [".shop h2", ["ہاتھ سے تیار، <em>آرڈر پر</em>"]],
  ["#filters .chip", ["سب", "ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی"]],
  ["#sortSelect option", ["نمایاں", "قیمت: کم سے زیادہ", "قیمت: زیادہ سے کم"]],
  [".how .eyebrow", ["طریقہ کار"]],
  [".how h2", ["تین آسان <em>مراحل</em> میں آپ کا آرڈر"]],
  [".step h3", ["پرسنلائز کریں", "تصدیق کریں", "وصول کریں"]],
  [".step p", ["اپنی پسند کی چیز منتخب کریں اور نام، رنگ، پھول اور اپنا پیغام شامل کریں۔",
    "واٹس ایپ پر آرڈر بھیجیں۔ بنانے سے پہلے ہم ہر تفصیل کی آپ سے تصدیق کرتے ہیں۔",
    "آپ کی چیز محبت سے ہاتھ سے تیار ہو کر پاکستان میں کہیں بھی آپ کے دروازے تک پہنچتی ہے۔"]],
  [".story-text .eyebrow", ["ہماری کہانی"]],
  [".story-text h2", ["ہر چیز ایک <em>کہانی</em> سناتی ہے"]],
  [".story-text p:not(.eyebrow)", ["کریئیٹو کریئیشنز کی دنیا میں خوش آمدید۔ ہم اصلی پھولوں، ریزن اور چاکلیٹ سے ایسے تحفے بناتے ہیں جو یاد رہیں: پھولوں والے پینڈنٹ، گلاب والی ٹرے، کیک اسٹینڈ، بکے اور سرپرائز باکس، ہر ایک آرڈر پر ہاتھ سے تیار۔",
    "کیا آپ کے پاس نکاح، بارات یا کسی خاص دن کے پھول ہیں؟ ہمیں بھیجیں، ہم انہیں ریزن میں محفوظ کر دیں گے، عمر بھر کی یادگار۔"]],
  [".story-text .btn", ["پرسنلائز کرنا شروع کریں"]],
  [".reviews .eyebrow", ["گاہکوں کی محبت"]],
  [".reviews h2", ["ہمارے <em>گاہکوں</em> کی رائے"]],
  [".sample-note", ["پریویو کے لیے نمونے کے ریویوز۔ لانچ سے پہلے اصل گاہکوں کے ریویوز لگائیں۔"]],
  [".newsletter h2", ["ہماری تازہ <em>تخلیقات</em> دیکھیں"]],
  [".newsletter > p", ["ہر ہفتے انسٹاگرام پر نئی چیزیں۔ کسٹم آرڈر کے لیے واٹس ایپ پر میسج کریں۔"]],
  [".band-ctas a", ["انسٹاگرام @by_creative_creations", "واٹس ایپ 0326 4029551"]],
  [".footer-grid > div:first-child p", ["ریزن جیولری، پھولوں کی یادگاریں، چاکلیٹ بکے اور نکاح نامے، آرڈر پر ہاتھ سے تیار۔"]],
  [".footer h4", ["خریداری", "مدد", "رابطہ"]],
  [".footer-grid > div:nth-child(2) a", ["ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی"]],
  [".footer-grid > div:nth-child(3) a", ["آرڈر کیسے کریں", "کسٹم آرڈرز", "پورے پاکستان میں ڈیلیوری"]],
  [".footer-grid > div:nth-child(4) a", ["واٹس ایپ: 0326 4029551", "انسٹاگرام: @by_creative_creations"]],
  [".copyright", ["© 2026 کریئیٹو کریئیشنز۔ جملہ حقوق محفوظ ہیں۔"]],
  [".qty-row .btn", ["بیگ میں شامل کریں"]],
  [".giftwrap", [`<input type="checkbox" id="giftwrap"> ہاتھ سے لکھا گفٹ نوٹ شامل کریں (مفت)`]],
  [".drawer-head h3", ["آپ کا بیگ"]],
  [".subtotal span", ["ذیلی رقم"]],
  [".drawer-foot .btn", ["آرڈر کریں"]],
  [".drawer-foot .small", ["کیش آن ڈیلیوری · بینک ٹرانسفر"]],
];
const UR_PLACEHOLDERS = { "#searchInput": "مصنوعات تلاش کریں…" };

function applyLang() {
  const ur = lang === "ur";
  document.documentElement.lang = ur ? "ur" : "en";
  document.documentElement.dir = ur ? "rtl" : "ltr";
  document.getElementById("langBtn").textContent = ur ? "English" : "اردو";
  UR_STATIC.forEach(([sel, list]) => document.querySelectorAll(sel).forEach((el, i) => {
    if (list[i] == null) return;
    if (el.dataset.en === undefined) el.dataset.en = el.innerHTML;
    el.innerHTML = ur ? list[i] : el.dataset.en;
  }));
  Object.entries(UR_PLACEHOLDERS).forEach(([sel, txt]) => {
    const el = document.querySelector(sel); if (!el) return;
    if (el.dataset.enPh === undefined) el.dataset.enPh = el.placeholder;
    el.placeholder = ur ? txt : el.dataset.enPh;
  });
  renderGrid(); renderCart();
}
function toggleLang() { lang = lang === "ur" ? "en" : "ur"; store.set("cc_lang", lang); closeAll(); applyLang(); }

/* ---------- Art renderers (shared by cards, preview & cart) ---------- */
function art(p, c, size = "card") {
  c = c || p.def;
  const s = size === "preview" ? 1.5 : size === "thumb" ? .3 : 1;
  switch (p.type) {
    case "necklace": {
      const m = METALS[c.metal], f = FONTS[c.font || "script"];
      const fs = Math.max(1.6, 3.6 - Math.max(0, (c.text || "").length - 6) * .22) * s;
      return `<div class="pv-necklace">
        <svg viewBox="0 0 300 300" preserveAspectRatio="none"><path d="M-10 -10 Q150 330 310 -10" fill="none" stroke="${m.stroke}" stroke-width="${size === "thumb" ? 4 : 2}" stroke-dasharray="2 3"/></svg>
        <span class="pv-name" style="font-family:${f.css};font-weight:${f.weight || 400};font-size:${fs}rem;background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent">${esc(c.text || " ")}</span></div>`;
    }
    case "ring": {
      const cls = c.metal === "silver" ? "ring silver" : "ring";
      const st = `transform:scale(${s})`;
      return `<div class="art-ring" style="${st}"><div class="${cls}">${esc(c.a || "")}</div><div class="${cls}">${esc(c.b || "")}</div></div>`;
    }
    case "bracelet": {
      const m = METALS[c.metal];
      return `<div class="bracelet" style="border-color:${m.stroke};border-top-color:transparent;transform:scale(${s})"><span style="background:${m.grad}">${esc(c.text || "")}</span></div>`;
    }
    case "cert": {
      const t = CERT_THEMES[c.theme];
      const d = c.date ? new Date(c.date + "T00:00") : null;
      const ds = d ? d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : "";
      if (size === "thumb") return `<div style="width:70%;height:85%;background:${t.paper};border:2px solid ${t.accent}"></div>`;
      return `<div class="pv-cert" style="background:${t.paper};color:${t.ink};font-size:${size === "preview" ? 1 : .6}em;width:${size === "preview" ? 72 : 58}%">
        <div class="bis" style="color:${t.accent}">بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</div>
        <div><div class="ttl">Nikah Nama</div><div class="sub">Certificate of Marriage</div></div>
        <div class="names">${esc(c.groom || "")}<i style="color:${t.accent}">&amp;</i>${esc(c.bride || "")}</div>
        ${size === "preview" ? `<div class="verse">وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً</div>` : ""}
        <div class="details"><div>Date<b>${ds}</b></div><div>Format<b>${esc(c.format || "")}</b></div></div></div>`;
    }
    case "wall": {
      return `<div class="art-wall" style="transform:scale(${s})"><div class="arabic">${c.arabic}</div><small>${esc(c.text || "")}</small></div>`;
    }
    case "ringplate": {
      const d = c.date ? new Date(c.date + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
      const dark = c.theme === "emerald";
      return `<div class="plate" style="background:${PLATES[c.theme].bg};color:${dark ? "#f1d99a" : "#8a6a2a"};font-size:${size === "preview" ? 1 : .7}em">
        <div class="plate-rings"><div class="ring"></div><div class="ring"></div></div>
        <div class="plate-names">${esc(c.a || "")} <i>&amp;</i> ${esc(c.b || "")}</div><div class="plate-date">${d}</div></div>`;
    }
    case "photo":
      return `<div class="art-wall"><small>${esc(p.name)}</small></div>`;
    case "gift": {
      const m = METALS[c.metal];
      return `<div style="transform:scale(${s});text-align:center"><div style="font-size:4.5rem">🎁</div>
        <div style="font-family:'Great Vibes';font-size:2.6rem;margin-top:-.5rem;background:${m.grad};-webkit-background-clip:text;background-clip:text;color:transparent">${esc(c.text || "")}</div></div>`;
    }
  }
}
function bgClass(p, c) {
  c = c || p.def;
  if (p.type === "cert") return "";
  if (p.type === "wall") return c.theme === "dark" ? "art-dark" : "art-emerald";
  if (p.type === "gift") return p.id === 11 ? "art-emerald" : "art-cream";
  if (p.type === "ring" || p.type === "ringplate") return p.type === "ringplate" ? "art-blush" : "art-cream";
  if (p.type === "photo") return "art-cream";
  return METALS[c.metal]?.bg || "art-cream";
}
function bgStyle(p, c) {
  c = c || p.def;
  return p.type === "cert" ? `background:${CERT_THEMES[c.theme].bg}` : "";
}
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
const stars = r => "★".repeat(Math.round(r)) + "☆".repeat(5 - Math.round(r));

/* ---------- Product grid ---------- */
function renderGrid() {
  const q = state.search.toLowerCase();
  let list = PRODUCTS.filter(p => (state.filter === "all" || p.cat === state.filter) &&
    (p.name.toLowerCase().includes(q) || p.ur.includes(state.search)));
  if (state.sort === "low") list.sort((a, b) => a.price - b.price);
  if (state.sort === "high") list.sort((a, b) => b.price - a.price);
  const grid = document.getElementById("productGrid");
  grid.innerHTML = list.length ? list.map(p => `
    <article class="product reveal" onclick="openProduct(${p.id})">
      <div class="p-img ${bgClass(p)}" style="${bgStyle(p)}">
        ${p.badge ? `<span class="badge ${p.badge === "Sale" ? "sale" : ""}">${p.badge}</span>` : ""}
        ${p.photos.length ? `<img class="p-photo" src="${esc(p.photos[0])}" alt="${esc(pname(p))}" loading="lazy">` : `<div class="inner">${art(p)}</div>`}
        <button class="quick">${t("Personalise ✦")}</button>
      </div>
      <div class="p-info">
        <h3>${pname(p)}</h3>
        <div class="p-meta">
          <span class="p-price"><b>${fmt(p.price)}</b>${p.was ? `<s>${fmt(p.was)}</s>` : ""}</span>
          <span class="p-tag">${t("Handmade to order")}</span>
        </div>
      </div>
    </article>`).join("") : `<p class="empty">${t("No products match your search.")}</p>`;
  observeReveal();
}

/* ---------- Personalisation modal ---------- */
function openProduct(id) {
  current = PRODUCTS.find(p => p.id === id);
  config = { ...current.def };
  qty = 1; view = current.type === "photo" ? 0 : "design";
  document.getElementById("qty").textContent = 1;
  document.getElementById("giftwrap").checked = false;
  document.getElementById("mCat").textContent = t(CATS[current.cat]);
  document.getElementById("mTitle").textContent = pname(current);
  document.getElementById("mRating").innerHTML = `<span>✦ ${t("Handmade to order")}</span>`;
  document.getElementById("mDesc").textContent = current.desc;
  document.getElementById("previewNote").textContent = current.type === "photo"
    ? t("✦ Photo of our previous work. Yours is handmade to your choices.") : t("✦ Live preview: your piece is handmade to match");
  buildForm();
  updatePreview();
  const d1 = addDays(5), d2 = addDays(7);
  document.getElementById("delivery").innerHTML = current.def.format === "Digital PDF"
    ? `⚡ ${t("Order now, receive your <b>digital file within 48 hours</b>")}`
    : `🚚 ${t("Order today, arrives")} <b dir="ltr">${d1} – ${d2}</b>${" · " + t("Details confirmed on WhatsApp")}`;
  show("modal"); show("overlay");
}
function addDays(n) {
  const d = new Date(); d.setDate(d.getDate() + n);
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
}

const CATS = { jewellery: "Resin Jewellery", nikah: "Nikah & Wedding", decor: "Resin Décor", gifts: "Bouquets & Hampers" };
function field(label, html, hint = "") { return `<div class="field"><label class="lbl">${t(label)}${hint ? `<small>${t(hint)}</small>` : ""}</label>${html}</div>`; }
function textInput(key, max, ph = "") { return `<input type="text" maxlength="${max}" data-key="${key}" value="${esc(config[key] || "")}" placeholder="${ph}">`; }
function opts(key, obj, swatch = false) {
  return `<div class="opts">${Object.entries(obj).map(([k, v]) => swatch
    ? `<button type="button" class="swatch ${config[key] === k ? "active" : ""}" data-key="${key}" data-val="${k}" title="${v.label}" style="background:${v.grad || v.bg}"></button>`
    : `<button type="button" class="opt ${config[key] === k ? "active" : ""}" data-key="${key}" data-val="${k}">${v.label || v}</button>`).join("")}</div>`;
}

function buildForm() {
  const p = current, f = document.getElementById("configForm");
  let h = "";
  if (p.type === "necklace") config.chain = config.chain || "18";
  if (p.type === "wall") config.size = config.size || "S";
  if (p.type === "necklace") {
    h += field("Your text", textInput("text", 12, "Enter a name"), "Max 12 characters");
    h += field("Font", opts("font", FONTS));
    h += field("Metal", opts("metal", METALS, true), `<span id="metalLabel">${METALS[config.metal].label}</span>`);
    h += field("Chain length", opts("chain", { "16": { label: '16"' }, "18": { label: '18"' }, "20": { label: '20"' } }));
  } else if (p.type === "ring") {
    h += `<div class="two">${field("His initial", textInput("a", 2))}${field("Her initial", textInput("b", 2))}</div>`;
    h += field("Metal", opts("metal", METALS, true), `<span id="metalLabel">${METALS[config.metal].label}</span>`);
    h += field("Inside engraving", textInput("inside", 20, "e.g. 12.04.2026"), "Optional");
    h += `<div class="two">${field("His size", `<input type="text" data-key="sizeA" placeholder="e.g. 9">`)}${field("Her size", `<input type="text" data-key="sizeB" placeholder="e.g. 6">`)}</div>`;
  } else if (p.type === "bracelet") {
    h += field("Engraving", textInput("text", 14, "Name, date or dua"), "Max 14 characters");
    h += field("Metal", opts("metal", METALS, true), `<span id="metalLabel">${METALS[config.metal].label}</span>`);
  } else if (p.type === "cert") {
    h += `<div class="two">${field("Groom's name", textInput("groom", 24))}${field("Bride's name", textInput("bride", 24))}</div>`;
    h += field("Nikah date", `<input type="date" data-key="date" value="${config.date}">`);
    h += field("Design theme", opts("theme", CERT_THEMES));
    h += field("Format", opts("format", { "Digital PDF": "Digital PDF", "Unframed A3": "Unframed A3", "Framed A3": "Framed A3" }));
    h += field("Witnesses, Wali & Mahr details", `<textarea rows="3" data-key="notes" placeholder="We'll add these to your certificate and send a proof for approval"></textarea>`, "Optional");
  } else if (p.type === "wall") {
    h += field("Family name / dedication", textInput("text", 24));
    h += field("Background", opts("theme", { dark: "Matte Black", emerald: "Emerald Green" }));
    h += field("Size", opts("size", { S: "12×16 in", M: "18×24 in (+Rs 1,500)", L: "24×36 in (+Rs 3,500)" }));
  } else if (p.type === "photo") {
    p.fields.forEach(fd => {
      if (fd.kind === "opts") {
        if (!config[fd.k]) config[fd.k] = fd.choices[0][0];
        h += field(fd.label, `<div class="opts">${fd.choices.map(([v, l, add]) => `<button type="button" class="opt ${config[fd.k] === v ? "active" : ""}" data-key="${fd.k}" data-val="${v}">${t(l)}${add ? ` (+${fmt(add)})` : ""}</button>`).join("")}</div>`, fd.hint);
      } else if (fd.kind === "text") h += field(fd.label, textInput(fd.k, fd.max), fd.hint);
      else h += field(fd.label, `<textarea rows="2" data-key="${fd.k}">${esc(config[fd.k] || "")}</textarea>`, fd.hint);
    });
  } else if (p.type === "ringplate") {
    h += `<div class="two">${field("Groom's name", textInput("a", 14))}${field("Bride's name", textInput("b", 14))}</div>`;
    h += field("Nikah date", `<input type="date" data-key="date" value="${config.date}">`);
    h += field("Plate colour", opts("theme", PLATES));
  } else if (p.type === "gift") {
    h += field("Recipient's name", textInput("text", 12));
    h += field("Metal for jewellery", opts("metal", METALS, true), `<span id="metalLabel">${METALS[config.metal].label}</span>`);
    h += field("Gift message", `<textarea rows="2" data-key="msg" placeholder="Write a heartfelt note…"></textarea>`, "Optional");
  }
  f.innerHTML = h;
  f.querySelectorAll("input, textarea").forEach(el => el.addEventListener("input", e => { config[e.target.dataset.key] = e.target.value; updatePreview(); }));
  f.querySelectorAll("[data-val]").forEach(el => el.addEventListener("click", () => {
    config[el.dataset.key] = el.dataset.val;
    el.parentElement.querySelectorAll("[data-val]").forEach(b => b.classList.toggle("active", b === el));
    const ml = document.getElementById("metalLabel");
    if (ml && config.metal) ml.textContent = METALS[config.metal].label;
    updatePreview();
  }));
}

function unitPrice() {
  let p = current.price;
  if (config.metal && current.type !== "ring" && current.type !== "gift") p += METALS[config.metal].add;
  if (current.type === "cert") {
    const luxury = current.id === 17;
    p = { "Digital PDF": luxury ? 1800 : 1500, "Unframed A3": luxury ? 4500 : 4200, "Framed A3": luxury ? 6500 : 6200 }[config.format];
  }
  if (current.type === "wall") p += { S: 0, M: 1500, L: 3500 }[config.size];
  if (current.type === "photo") current.fields.forEach(fd => {
    if (fd.kind === "opts") p += (fd.choices.find(ch => ch[0] === config[fd.k]) || [])[2] || 0;
  });
  return p;
}

function updatePreview(fromInput = true) {
  const pv = document.getElementById("preview");
  const isPhoto = current.type === "photo";
  if (fromInput && !isPhoto) view = "design";
  if (isPhoto && view === "design") view = 0;
  if (view === "design") {
    pv.className = "preview " + bgClass(current, config);
    pv.style.cssText = bgStyle(current, config);
    pv.innerHTML = art(current, config, "preview");
  } else {
    pv.className = "preview"; pv.style.cssText = "";
    const txt = isPhoto ? current.fields.filter(fd => fd.kind === "text").map(fd => config[fd.k]).filter(Boolean).join(" · ") : "";
    pv.innerHTML = `<img class="p-photo" src="${esc(current.photos[view])}" alt="${esc(pname(current))}">` +
      (txt ? `<div class="pv-ribbon">✦ <span></span></div>` : "");
    if (txt) pv.querySelector(".pv-ribbon span").textContent = txt;
  }
  const th = document.getElementById("thumbs");
  th.innerHTML = isPhoto ? (current.photos.length > 1 ? current.photos.map((src, i) => `<button type="button" class="thumb ${view === i ? "active" : ""}" onclick="showView(${i})"><img src="${esc(src)}" alt="${t("Photo")} ${i + 1}"></button>`).join("") : "")
    : current.photos.length ? [`<button type="button" class="thumb ${view === "design" ? "active" : ""}" onclick="showView('design')">✦ ${t("Your design")}</button>`]
    .concat(current.photos.map((src, i) => `<button type="button" class="thumb ${view === i ? "active" : ""}" onclick="showView(${i})"><img src="${esc(src)}" alt="${t("Photo")} ${i + 1}"></button>`)).join("") : "";
  const price = unitPrice();
  document.getElementById("mPrice").innerHTML = fmt(price) + (current.was ? `<s>${fmt(current.was)}</s>` : "");
}
function showView(v) { view = v; updatePreview(false); }
function changeQty(d) { qty = Math.max(1, Math.min(10, qty + d)); document.getElementById("qty").textContent = qty; }

/* ---------- Cart ---------- */
function summary(p, c) {
  const parts = [];
  if (p.type === "photo") {
    p.fields.forEach(fd => {
      if (fd.kind === "opts") parts.push(`${fd.label}: ${(fd.choices.find(ch => ch[0] === c[fd.k]) || ["", c[fd.k]])[1]}`);
      else if (fd.kind === "text" && c[fd.k]) parts.push(`${fd.label}: "${c[fd.k]}"`);
    });
    return parts.join(" · ");
  }
  if (p.type === "ringplate") return [`${c.a} & ${c.b}`, c.date, PLATES[c.theme].label].filter(Boolean).join(" · ");
  if (c.text) parts.push(`"${c.text}"`);
  if (c.a || c.b) parts.push(`Initials ${c.a || "-"} & ${c.b || "-"}`);
  if (c.groom) parts.push(`${c.groom} & ${c.bride}`);
  if (c.metal) parts.push(METALS[c.metal].label);
  if (c.font) parts.push(FONTS[c.font].label + " font");
  if (c.chain) parts.push(c.chain + '" chain');
  if (c.theme && CERT_THEMES[c.theme]) parts.push(CERT_THEMES[c.theme].label);
  if (c.format) parts.push(c.format);
  if (c.size) parts.push("Size " + c.size);
  return parts.join(" · ");
}
function addToCart() {
  const gift = document.getElementById("giftwrap").checked;
  cart.push({ id: current.id, config: { ...config }, qty, price: unitPrice(), gift });
  save();
  closeAll();
  toast(`✦ ${pname(current)} ${t("added to your bag")}`);
  const cc = document.getElementById("cartCount");
  cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
  setTimeout(openCart, 600);
}
function removeItem(i) { cart.splice(i, 1); save(); renderCart(); }
function save() { store.set("cc_cart2", cart); renderCart(); }
function renderCart() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.qty * i.price, 0);
  document.getElementById("cartCount").textContent = count;
  document.getElementById("subtotal").textContent = fmt(total);
  const left = FREE_SHIP - total;
  document.getElementById("shipMsg").innerHTML = left > 0 ? `${t("You're")} <b>${fmt(left)}</b> ${t("away from")} <b>${t("free delivery")}</b>` : `🎉 ${t("You've unlocked")} <b>${t("free delivery")}!</b>`;
  document.getElementById("shipFill").style.width = Math.min(100, total / FREE_SHIP * 100) + "%";
  document.getElementById("drawerItems").innerHTML = cart.length ? cart.map((it, i) => {
    const p = PRODUCTS.find(x => x.id === it.id);
    return `<div class="ci">
      <div class="ci-img ${bgClass(p, it.config)}" style="${bgStyle(p, it.config)}">${p.photos.length ? `<img class="p-photo" src="${esc(p.photos[0])}" alt="">` : ""}<div style="transform:scale(.32);width:300%;height:300%;display:grid;place-items:center">${art(p, it.config)}</div></div>
      <div><h4>${pname(p)}</h4><p>${esc(summary(p, it.config))}${it.gift ? " · " + t("Gift note") : ""}</p><p>${t("Qty")} ${it.qty}</p></div>
      <div class="ci-right"><b>${fmt(it.price * it.qty)}</b><br><button onclick="removeItem(${i})">${t("Remove")}</button></div></div>`;
  }).join("") : `<div class="empty-bag"><div>${t("Your bag is empty")}</div><p>${t("Find something made just for you.")}</p></div>`;
}
/* ---------- WhatsApp checkout ---------- */
let orderText = "";
function totals() {
  const sub = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const ship = sub >= FREE_SHIP ? 0 : DELIVERY_FEE;
  return { sub, ship, total: sub + ship };
}
function setCheckoutMode(on) {
  document.getElementById("checkoutView").hidden = !on;
  document.getElementById("drawerItems").hidden = on;
  document.getElementById("drawerFoot").hidden = on;
}
function checkout() {
  if (!cart.length) return toast(t("Your bag is empty"));
  const c = store.get("cc_customer", {});
  const { sub, ship, total } = totals();
  const inp = (k, label, type = "text", extra = "") => `<div class="field"><label class="lbl" for="co-${k}">${t(label)}</label>
    <input id="co-${k}" name="${k}" type="${type}" value="${esc(c[k] || "")}" ${extra}></div>`;
  document.getElementById("checkoutView").innerHTML = `
    <form id="checkoutForm">
      <h4 class="co-title">${t("Delivery details")}</h4>
      ${inp("name", "Full name", "text", 'required autocomplete="name"')}
      ${inp("phone", "Phone / WhatsApp", "tel", 'required autocomplete="tel" placeholder="03XX XXXXXXX"')}
      ${inp("city", "City", "text", 'required autocomplete="address-level2"')}
      <div class="field"><label class="lbl" for="co-address">${t("Full address")}</label>
        <textarea id="co-address" name="address" rows="2" required autocomplete="street-address">${esc(c.address || "")}</textarea></div>
      <div class="field"><span class="lbl">${t("Payment")}</span><div class="opts">
        ${["Cash on delivery", "Bank transfer"].map(m => `<label class="opt-radio"><input type="radio" name="payment" value="${m}" ${(c.payment || "Cash on delivery") === m ? "checked" : ""}> ${t(m)}</label>`).join("")}
      </div></div>
      <div class="field"><label class="lbl" for="co-notes">${t("Order notes")} <small>${t("Optional")}</small></label>
        <textarea id="co-notes" name="notes" rows="2"></textarea></div>
      <div class="co-sum">
        <div><span>${t("Subtotal")}</span><b>${fmt(sub)}</b></div>
        <div><span>${t("Delivery")}</span><b>${ship ? fmt(ship) : t("Free")}</b></div>
        <div class="tot"><span>${t("Total")}</span><b>${fmt(total)}</b></div>
      </div>
      <button class="btn btn-gold full">${t("Review order")}</button>
      <button type="button" class="link-btn" onclick="setCheckoutMode(false)">${t("← Back to bag")}</button>
    </form>
    <div id="orderReview" hidden></div>`;
  setCheckoutMode(true);
  document.getElementById("checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    store.set("cc_customer", { name: d.name, phone: d.phone, city: d.city, address: d.address, payment: d.payment });
    reviewOrder(d);
  });
}
function reviewOrder(d) {
  const { sub, ship, total } = totals();
  const id = "CC-" + Date.now().toString().slice(-6);
  const extra = c => [c.inside && `Inside engraving: ${c.inside}`, (c.sizeA || c.sizeB) && `Ring sizes: ${c.sizeA || "-"} / ${c.sizeB || "-"}`,
    c.date && `Nikah date: ${c.date}`, c.notes && `Details: ${c.notes}`, c.msg && `Message: ${c.msg}`].filter(Boolean);
  const lines = [
    "Assalam-o-Alaikum! I'd like to place an order with Creative Creations.",
    `Order #${id}`, "",
    ...cart.flatMap((it, i) => {
      const p = PRODUCTS.find(x => x.id === it.id);
      return [`${i + 1}. ${p.name} x${it.qty}: ${fmt(it.price * it.qty)}`, `   ${summary(p, it.config)}`,
        ...extra(it.config).map(x => "   " + x), ...(it.gift ? ["   + Handwritten gift note"] : [])];
    }), "",
    `Subtotal: ${fmt(sub)}`, `Delivery: ${ship ? fmt(ship) : "Free"}`, `Total: ${fmt(total)}`, "",
    `Name: ${d.name}`, `Phone: ${d.phone}`, `City: ${d.city}`, `Address: ${d.address}`, `Payment: ${d.payment}`,
    ...(d.notes ? [`Notes: ${d.notes}`] : []),
  ];
  orderText = lines.join("\n");
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(orderText)}`;
  document.getElementById("checkoutForm").hidden = true;
  const r = document.getElementById("orderReview");
  r.hidden = false;
  r.innerHTML = `<h4 class="co-title">${t("Confirm your order")}</h4>
    <pre class="order-text" dir="ltr"></pre>
    <p class="small">${t("WhatsApp will open with your order ready to send. We'll reply with your design proof and confirmation.")}</p>
    <a class="btn btn-wa full" href="${url}" target="_blank" rel="noopener">${t("Send order on WhatsApp")}</a>
    <button type="button" class="btn btn-dark full" id="copyBtn" onclick="copyOrder()">${t("Copy order details")}</button>
    <button type="button" class="link-btn" onclick="document.getElementById('orderReview').hidden=true;document.getElementById('checkoutForm').hidden=false">${t("← Edit details")}</button>`;
  r.querySelector(".order-text").textContent = orderText;
}
async function copyOrder() {
  try { await navigator.clipboard.writeText(orderText); document.getElementById("copyBtn").textContent = t("Copied!"); }
  catch { const pre = document.querySelector(".order-text"); getSelection().selectAllChildren(pre); }
}

/* ---------- UI helpers ---------- */
function show(id) { document.getElementById(id).classList.add("show"); }
function openCart() { renderCart(); setCheckoutMode(false); show("drawer"); show("overlay"); }
function closeAll() { ["modal", "drawer", "overlay"].forEach(id => document.getElementById(id).classList.remove("show")); }
function toggleMenu() { document.getElementById("nav").classList.toggle("open"); }
function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2800);
}
function setFilter(f) {
  state.filter = f;
  document.querySelectorAll("#filters .chip").forEach(c => c.classList.toggle("active", c.dataset.filter === f));
  renderGrid();
}
let io;
function observeReveal() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
}

/* ---------- Init ---------- */
document.querySelectorAll("[data-filter]").forEach(el => el.addEventListener("click", () => {
  setFilter(el.dataset.filter);
  document.getElementById("nav").classList.remove("open");
}));
document.getElementById("searchInput").addEventListener("input", e => { state.search = e.target.value; renderGrid(); });
document.getElementById("sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeAll(); });
document.querySelectorAll(".section-head, .step, .review, .cat, .story-text").forEach(el => el.classList.add("reveal"));
applyLang();
observeReveal();
