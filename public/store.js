/* ============ Creative Creations: store logic ============ */

/* ---------- Storage (may be unavailable) ---------- */
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

let state = { filter: "all", search: "", sort: "featured", price: "all" };
let saved = new Set(store.get("cc_saved", []));       // ♡ favourites, kept on this device
// Grid size: l / m / s. Default: 4 across on computers, 2 across on phones.
let density = store.get("cc_density", null) || (matchMedia("(max-width: 560px)").matches ? "m" : "s");
let current = null, config = {}, qty = 1, view = "design";
let cart = store.get("cc_cart2", []);  // cleaned up once the catalogue has loaded
let lang = store.get("cc_lang", "en");

/* ---------- Urdu ---------- */
const UR = {
  "✦ Handmade to your choices. We confirm the design on WhatsApp.": "✦ آپ کی پسند کے مطابق ہاتھ سے تیار۔ ڈیزائن کی تصدیق واٹس ایپ پر ہو گی۔",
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
"Free proof on WhatsApp": "واٹس ایپ پر مفت پروف", "Please describe your idea first.": "پہلے اپنا آئیڈیا لکھیں۔",
  "Delivery charges": "ڈیلیوری چارجز", "all over Pakistan": "پورے پاکستان میں",
  "Your bag is empty": "آپ کا بیگ خالی ہے", "Find something made just for you.": "اپنے لیے کچھ خاص تلاش کریں۔",
  "Remove": "ہٹائیں", "Qty": "تعداد", "Gift note": "گفٹ نوٹ", "added to your bag": "بیگ میں شامل ہو گیا",
  "Delivery details": "ڈیلیوری کی تفصیل", "Full name": "پورا نام", "Phone / WhatsApp": "فون / واٹس ایپ", "City": "شہر",
  "Full address": "مکمل پتہ", "Payment": "ادائیگی", "Cash on delivery": "کیش آن ڈیلیوری", "Bank transfer": "بینک ٹرانسفر",
  "Order notes": "آرڈر کے بارے میں ہدایات", "Review order": "آرڈر دیکھیں", "← Back to bag": "→ بیگ پر واپس",
  "Confirm your order": "اپنا آرڈر کنفرم کریں", "Send order on WhatsApp": "واٹس ایپ پر آرڈر بھیجیں",
  "Copy order details": "آرڈر کی تفصیل کاپی کریں", "Copied!": "کاپی ہو گیا!", "← Edit details": "→ تفصیل تبدیل کریں",
  "Subtotal": "ذیلی رقم", "Delivery": "ڈیلیوری", "Total": "کل رقم",
  "On Sale": "سیل", "Special Offers": "خاص آفرز", "Limited-time discounts on handmade favourites.": "ہاتھ سے بنی پسندیدہ چیزوں پر محدود وقت کی رعایت۔",
  "View all": "سب دیکھیں", "products": "اشیاء", "product": "چیز", "← All categories": "→ تمام کیٹیگریز", "Save": "بچت", "OFF": "رعایت",
  "out of 5": "میں سے 5", "reviews": "ریویوز", "review": "ریویو", "Choose a product": "چیز منتخب کریں",
  "Please choose a star rating.": "براہ کرم ستاروں سے ریٹنگ دیں۔", "Please enter your name.": "براہ کرم اپنا نام لکھیں۔",
  "Please write a few words about your order (at least 10 characters).": "براہ کرم اپنے آرڈر کے بارے میں چند الفاظ لکھیں (کم از کم 10 حروف)۔",
  "Sending…": "بھیجا جا رہا ہے…", "Could not send your review. Please try again.": "ریویو نہیں بھیجا جا سکا۔ دوبارہ کوشش کریں۔",
  "results for": "نتائج برائے", "Clear search": "تلاش صاف کریں",
  "Shop All": "تمام اشیاء", "Add to bag": "بیگ میں ڈالیں", "Personalise & order": "پرسنلائز کر کے آرڈر کریں", "Personalise": "پرسنلائز کریں",
  "Save": "بچت", "Saved": "محفوظ", "Your saved favourites": "آپ کی پسندیدہ اشیاء", "Tap ♡ on any product to save it here.": "کسی بھی چیز پر ♡ دبا کر اسے یہاں محفوظ کریں۔",
  "Save for later": "بعد کے لیے محفوظ کریں", "item": "چیز", "items": "اشیاء", "Showing": "دکھائی جا رہی ہیں",
  "Handmade resin jewellery, resin décor, chocolate bouquets, gift hampers and Nikah keepsakes, made to order and delivered all over Pakistan.":
    "ہاتھ سے بنی ریزن جیولری، ریزن ڈیکور، چاکلیٹ بکے، گفٹ ہیمپرز اور نکاح کی یادگاریں، آرڈر پر تیار اور پورے پاکستان میں ڈیلیوری۔",
  "WhatsApp will open with your order ready to send. We'll reply with your design proof and confirmation.": "واٹس ایپ پر آپ کا آرڈر تیار ہو گا، بس بھیج دیں۔ ہم ڈیزائن پروف اور تصدیق کے ساتھ جواب دیں گے۔",
};
const t = s => lang === "ur" ? (UR[s] || s) : s;
const pname = p => lang === "ur" ? (p.ur || p.name) : p.name;
const pdesc = p => lang === "ur" && p.descUr ? p.descUr : p.desc;
// Only photos uploaded from the admin panel are shown (Vercel Blob or local /uploads/).
const safeImg = u => typeof u === "string" && (/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//.test(u) || /^\/uploads\/[\w.-]+$/.test(u)) ? u : null;
const photos = p => (p.images || []).map(safeImg).filter(Boolean);
const offPct = p => p.was && p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;

// Shop sections, in display order. The intro text is read by customers and by search engines.
const CAT_ORDER = ["jewellery", "decor", "gifts", "nikah"];
const CAT_INFO = {
  jewellery: { ico: "🌸",
    en: "Handmade resin jewellery with real preserved flowers: flower pendants, resin earrings, bridal jhumkas and personalised name necklaces.",
    ur: "اصلی محفوظ پھولوں والی ہاتھ سے بنی ریزن جیولری: پھولوں والے پینڈنٹ، ریزن جھمکے، برائیڈل جھمکا سیٹ اور نام والے ہار۔" },
  decor: { ico: "🌹",
    en: "Resin art for your home: preserved rose trays, resin cake stands, paperweights, name keychains and Mashallah name plaques.",
    ur: "آپ کے گھر کے لیے ریزن آرٹ: گلاب والی ٹرے، ریزن کیک اسٹینڈ، پیپر ویٹ، نام والی کی چین اور ماشاءاللہ نیم پلیٹ۔" },
  gifts: { ico: "💐",
    en: "Chocolate bouquets, flower boxes, surprise snack boxes and Eid gift hampers for birthdays, anniversaries and every celebration.",
    ur: "سالگرہ، شادی کی سالگرہ اور ہر خوشی کے لیے چاکلیٹ بکے، پھولوں کے باکس، سرپرائز اسنیک باکس اور عید گفٹ ہیمپرز۔" },
  nikah: { ico: "💍",
    en: "Nikah certificates, Nikah nama designs, ring plates and wedding flower preservation: keepsakes of your special day.",
    ur: "نکاح نامے، نکاح نامہ ڈیزائن، رنگ پلیٹس اور شادی کے پھولوں کی حفاظت: آپ کے خاص دن کی یادگاریں۔" },
};
const catIntro = c => lang === "ur" ? CAT_INFO[c].ur : CAT_INFO[c].en;

// Static page text: [selector, Urdu HTML for each match in order] (null = keep English)
const UR_STATIC = [
  [".announce-track", [`<span>✦ پورے پاکستان میں ڈیلیوری</span><span>✦ اصلی پھولوں اور ریزن سے ہاتھ سے تیار</span><span>✦ کسٹم آرڈرز قبول کیے جاتے ہیں</span><span>✦ واٹس ایپ پر آرڈر کریں: 0326 4029551</span>`]],
  ["#nav a", ["تمام اشیاء", "ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی", "کسٹم آرڈر", "ہماری کہانی", "واٹس ایپ: 0326 4029551"]],
  [".custom .eyebrow", ["کسٹم آرڈر · خاص آپ کے لیے"]],
  [".custom h2", ["کوئی آئیڈیا ہے؟ <em>ہم اسے خوبصورت بنائیں گے۔</em>"]],
  [".custom-lead", ["کوئی ایسا پرسنلائزڈ تحفہ چاہیے جو ہماری شاپ میں نہیں؟ ہمیں اپنا آئیڈیا بتائیں: نام، تاریخ، پسندیدہ پھول، رنگ یا کوئی تصویر جو آپ کو پسند ہو۔ ہم بتائیں گے کہ اسے اور خوبصورت کیسے بنایا جائے، اور بنانے سے پہلے قیمت کا اندازہ بھیجیں گے۔"]],
  [".custom-points b", ["اپنا آئیڈیا بتائیں", "ڈیزائن کے مشورے لیں", "قیمت کا اندازہ لیں"]],
  [".custom-points small", ["یہاں لکھیں، یا واٹس ایپ پر تصویر یا اسکرین شاٹ بھیجیں۔", "پھول، رنگ، نام اور فنشنگ کے آئیڈیاز ہماری ٹیم سے۔", "کام شروع ہونے سے پہلے قیمت معلوم ہو گی۔ آپ کی منظوری کے بغیر کچھ نہیں بنے گا۔"]],
  [".custom-tags span", ["نام والی جیولری", "ریزن آرٹ", "نکاح کی یادگاریں", "شادی کے پھول محفوظ کروائیں", "سالگرہ سرپرائز", "شادی کی سالگرہ کے تحفے", "عید کے تحفے", "چاکلیٹ بکے", "دلہن کے تحفے", "اس کے اور اُس کے لیے تحفے"]],
  [".custom-card h3", ["اپنا آئیڈیا بتائیں"]],
  ["#ideaForm label.lbl", ["آپ کا نام", "موقع", "آپ کا آئیڈیا", "کب تک چاہیے <small>اختیاری</small>"]],
  ["#ideaOccasion option", ["نکاح / شادی", "سالگرہ", "شادی کی سالگرہ", "عید", "منگنی / مہندی", "بس یونہی", "کچھ اور"]],
  ["#ideaForm .btn", ["اپنا آئیڈیا واٹس ایپ پر بھیجیں"]],
  [".custom-note", ["ہم ڈیزائن کے مشوروں اور قیمت کے اندازے کے ساتھ جواب دیں گے۔", "ہماری ٹیم کے چیک کرنے کے بعد ریویوز سائٹ پر نظر آتے ہیں۔"]],
  ["#rvEmpty", ["کریئیٹو کریئیشنز کے بارے میں اپنا تجربہ سب سے پہلے شیئر کریں۔"]],
  ["#rvWriteBtn", ["✎ ریویو لکھیں"]],
  ["#rvThanks", ["شکریہ! آپ کا ریویو بھیج دیا گیا ہے۔ ہماری ٹیم کے چیک کرنے کے بعد یہاں نظر آئے گا۔"]],
  [".rv-form h3", ["اپنا تجربہ شیئر کریں"]],
  ["#rvForm .lbl", ["آپ کی ریٹنگ", "آپ کا نام", "شہر <small>اختیاری</small>", "آپ نے کیا خریدا؟ <small>اختیاری</small>", "آپ کا ریویو"]],
  ["#rvCancel", ["منسوخ"]],
  ["#rvSubmit", ["ریویو بھیجیں"]],
  [".hero .eyebrow", ["پاکستان میں ہاتھ سے بنی ریزن جیولری اور کسٹم تحفے"]],
  [".hero .h1-main", ["اصلی پھول،<br><em>ہمیشہ کے لیے محفوظ۔</em>"]],
  [".hero-sub", ["اصلی پھولوں والی ریزن جیولری اور یادگاریں، چاکلیٹ بکے، سرپرائز باکس اور خاص نکاح نامے: آرڈر پر ہاتھ سے تیار، پورے پاکستان میں ڈیلیوری۔"]],
  [".hero-ctas a", ["کلیکشن دیکھیں", "شادی کے پھول محفوظ کروائیں"]],
  [".hero-stats strong", [null, "اصلی", "پورا پاکستان"]],
  [".hero-stats span", ["ہاتھ سے تیار", "محفوظ کیے گئے پھول", "ڈیلیوری"]],
  [".hero-card-1 p", ["ریزن میں محفوظ اصلی پھول"]],
  [".arch p", ["محبت سے ہاتھ سے تیار"]],
  [".wa-float-label", ["واٹس ایپ سپورٹ"]],
  [".trust b", ["آرڈر پر تیار", "اصلی پھول", "پہلے ڈیزائن کی تصدیق", "پورے پاکستان میں ڈیلیوری"]],
  [".trust small", ["نام، تاریخیں اور آپ کے رنگ", "ریزن میں محفوظ", "واٹس ایپ پر تفصیل کی تصدیق", "آپ کے دروازے تک"]],
  [".categories .eyebrow", ["کیٹیگری کے لحاظ سے خریدیں"]],
  [".categories h2", ["ہر <em>خوبصورت لمحے</em> کے لیے کچھ خاص"]],
  [".cat h3", ["ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی"]],
  [".cat-cta", ["دیکھیں ←", "دیکھیں ←", "دیکھیں ←", "دیکھیں ←"]],
  [".cat > span", ["پینڈنٹ · جھمکے · بالیاں", "ٹرے · کیک اسٹینڈ · کی چین", "چاکلیٹ · گلاب · سرپرائز باکس", "نکاح نامے · رنگ پلیٹ · پھولوں کی یادگار"]],
  [".shop .eyebrow", ["ہماری کلیکشن"]],
  ["#filterBtn span", ["فلٹر"]],
  [".sort-wrap > span", ["ترتیب"]],
  [".fp-lbl", ["تلاش", "قیمت"]],
  ["#priceOpts .opt", ["کوئی بھی قیمت", "2,000 روپے سے کم", "2,000 – 4,000 روپے", "4,000 روپے سے زیادہ"]],
  ["#clearFilters", ["سب صاف کریں"]],
  ["#applyFilters", ["اشیاء دکھائیں"]],
  [".faq .eyebrow", ["سوال و جواب"]],
  [".faq h2", ["اکثر پوچھے جانے والے <em>سوالات</em>"]],
  [".faq summary", ["کیا آپ پورے پاکستان میں ریزن جیولری اور تحفے ڈیلیور کرتے ہیں؟", "میں آرڈر کی ادائیگی کیسے کر سکتا/سکتی ہوں؟",
    "کیا میں ایسا کسٹم تحفہ آرڈر کر سکتا/سکتی ہوں جو شاپ میں نہیں ہے؟", "کیا آپ میرے نکاح یا شادی کے پھول ریزن میں محفوظ کر سکتے ہیں؟",
    "ڈیجیٹل نکاح نامہ کتنی جلدی ملے گا؟", "کیا آپ کی ریزن جیولری میں پھول اصلی ہوتے ہیں؟"]],
  [".faq details p", ["جی ہاں۔ ہم لاہور، کراچی، اسلام آباد، راولپنڈی، فیصل آباد، ملتان اور پشاور سمیت پاکستان کے ہر شہر میں ڈیلیوری کرتے ہیں۔ ڈیلیوری چارجز فی آرڈر 250 روپے ہیں اور ڈیزائن کی تصدیق کے بعد عموماً 5 سے 7 دن لگتے ہیں۔",
    "آپ کیش آن ڈیلیوری یا بینک ٹرانسفر سے ادائیگی کر سکتے ہیں۔ ویب سائٹ پر آرڈر کریں، ہم بنانے سے پہلے واٹس ایپ پر آپ سے تفصیل کی تصدیق کریں گے۔",
    "جی ہاں۔ کسٹم آرڈر فارم استعمال کریں یا واٹس ایپ پر اپنا آئیڈیا بھیجیں: نام، تاریخ، رنگ، پھول یا کوئی پسندیدہ تصویر۔ ہم ڈیزائن کے مشورے اور قیمت کا اندازہ بھیجیں گے، اور آپ کی منظوری کے بغیر کچھ نہیں بنے گا۔",
    "جی ہاں۔ \"شادی کے پھول محفوظ کروائیں\" منتخب کریں، ہم واٹس ایپ پر آپ کے پھولوں کے پک اپ یا کورئیر کا انتظام کریں گے۔ آپ کے نکاح، بارات یا دلہن کے گلدستے کے پھول ریزن پیپر ویٹ، ٹرے یا نیم پلیٹ بن سکتے ہیں جو عمر بھر رہیں۔",
    "ڈیجیٹل نکاح نامہ ہائی ریزولوشن PDF کی صورت میں 48 گھنٹوں میں آپ کے واٹس ایپ پر بھیجا جاتا ہے، کہیں بھی پرنٹ کے لیے تیار۔ فریم شدہ اور بغیر فریم پرنٹ شدہ نکاح نامے بھی دستیاب ہیں۔",
    "جی ہاں۔ ہمارے پینڈنٹ، جھمکے، ٹرے اور پیپر ویٹ اصلی محفوظ کیے گئے پھولوں اور پتیوں سے ہاتھ سے بنائے جاتے ہیں، اس لیے ہر چیز منفرد ہوتی ہے۔"]],
  ["#filters .chip", ["سب", "ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی", "سیل ✦", "♡ محفوظ"]],
  ["#sortSelect option", ["نمایاں", "قیمت: کم سے زیادہ", "قیمت: زیادہ سے کم", "سب سے زیادہ رعایت"]],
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
  [".newsletter h2", ["ہماری تازہ <em>تخلیقات</em> دیکھیں"]],
  [".newsletter > p", ["ہر ہفتے انسٹاگرام پر نئی چیزیں۔ کسٹم آرڈر کے لیے واٹس ایپ پر میسج کریں۔"]],
  [".band-ctas a", ["انسٹاگرام @by_creative_creations", "واٹس ایپ 0326 4029551"]],
  [".footer-grid > div:first-child p", ["ریزن جیولری، پھولوں کی یادگاریں، چاکلیٹ بکے اور نکاح نامے، آرڈر پر ہاتھ سے تیار۔"]],
  [".footer h4", ["خریداری", "مدد", "رابطہ"]],
  [".footer-grid > div:nth-child(2) a", ["ریزن جیولری", "ریزن ڈیکور", "بکے اور ہیمپرز", "نکاح اور شادی"]],
  [".footer-grid > div:nth-child(3) a", ["آرڈر کیسے کریں", "کسٹم آرڈرز", "ریویوز", "عام سوالات", "پورے پاکستان میں ڈیلیوری"]],
  [".footer-grid > div:nth-child(4) a", ["واٹس ایپ: 0326 4029551", "انسٹاگرام: @by_creative_creations"]],
  [".copyright", ["© 2026 کریئیٹو کریئیشنز۔ جملہ حقوق محفوظ ہیں۔"]],
  [".qty-row .btn", ["بیگ میں شامل کریں"]],
  [".giftwrap", [`<input type="checkbox" id="giftwrap"> ہاتھ سے لکھا گفٹ نوٹ شامل کریں (مفت)`]],
  [".drawer-head h3", ["آپ کا بیگ"]],
  [".subtotal span", ["ذیلی رقم"]],
  [".drawer-foot .btn", ["آرڈر کریں"]],
  [".drawer-foot .small", ["کیش آن ڈیلیوری · بینک ٹرانسفر"]],
];
const UR_PLACEHOLDERS = { "#searchInput": "مصنوعات تلاش کریں…", "#ideaName": "مثلاً عائشہ",
  "#ideaText": "مثلاً میرے نکاح کے گلابوں والی ریزن ٹرے، ہمارے نام سنہری حروف میں اور تاریخ",
  "#rvName": "مثلاً عائشہ", "#rvCity": "مثلاً لاہور", "#rvText": "اپنے آرڈر، کوالٹی اور ڈیلیوری کے بارے میں بتائیں" };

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
  renderGrid(); renderCart(); renderReviews();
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
    case "photo": {
      const txt = (p.fields || []).filter(fd => fd.kind === "text").map(fd => c[fd.k]).filter(Boolean).join(" · ");
      return `<div class="art-photo" style="font-size:${size === "preview" ? 1.4 : 1}em"><div class="ap-ring"><span>${p.icon || "❀"}</span></div>
        <div class="ap-name">${esc(pname(p))}</div>${txt ? `<div class="ap-text">${esc(txt)}</div>` : ""}</div>`;
    }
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
// Image-first grid. Hover (or the + button on phones) shows quick options and "Add to bag".
const PRICE_RANGES = { all: () => true, u2: p => p.price < 2000, "2to4": p => p.price >= 2000 && p.price <= 4000, o4: p => p.price > 4000 };
// Products that can go straight into the bag: no name/date that the customer must type.
const quickable = p => p.type === "photo" && !(p.fields || []).some(fd => fd.kind === "text" && !fd.hint);
const firstOpts = p => (p.fields || []).find(fd => fd.kind === "opts" && fd.choices.length > 1);

function card(p) {
  const off = offPct(p), pics = photos(p), quick = quickable(p), fo = quick && firstOpts(p);
  const isSaved = saved.has(p.id);
  return `<article class="product" data-id="${p.id}" tabindex="0" aria-label="${esc(pname(p))}, ${fmt(p.price)}">
      <div class="p-img ${bgClass(p)}" style="${bgStyle(p)}">
        <div class="p-tags">${p.badge ? `<span class="badge ${p.badge === "Sale" ? "sale" : ""}">${esc(p.badge)}</span>` : ""}${off ? `<span class="off-tag">-${off}%</span>` : ""}</div>
        <button type="button" class="fav ${isSaved ? "on" : ""}" data-fav="${p.id}" aria-pressed="${isSaved}" aria-label="${t("Save for later")}">${isSaved ? "♥" : "♡"}</button>
        ${pics.length ? `<img class="p-photo" src="${esc(pics[0])}" alt="${esc(pname(p))}, ${esc(t(CATS[p.cat]))} by Creative Creations" loading="lazy">`
          + (pics[1] ? `<img class="p-photo p-photo2" src="${esc(pics[1])}" alt="" loading="lazy">` : "") : `<div class="inner">${art(p)}</div>`}
        <div class="p-quick">
          ${fo ? `<div class="pq-opts" role="group" aria-label="${esc(t(fo.label))}">${fo.choices.slice(0, 4).map(([v, l], i) =>
            `<button type="button" class="${i === 0 ? "on" : ""}" data-pick="${esc(fo.k)}" data-val="${esc(v)}">${esc(t(l))}</button>`).join("")}</div>` : ""}
          <div class="pq-actions">${quick
            ? `<button type="button" class="pq-add" data-add="${p.id}">${t("Add to bag")}</button><button type="button" class="pq-more" data-open="${p.id}">${t("Personalise")}</button>`
            : `<button type="button" class="pq-add" data-open="${p.id}">${t("Personalise & order")}</button>`}</div>
        </div>
        <button type="button" class="p-plus" ${quick ? `data-add="${p.id}"` : `data-open="${p.id}"`} aria-label="${quick ? t("Add to bag") : t("Personalise & order")}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 7h12l-1 13H7L6 7z"/><path d="M9 7a3 3 0 0 1 6 0"/><path d="M12 11v5M9.5 13.5h5"/></svg></button>
      </div>
      <div class="p-info">
        <h3>${esc(pname(p))}</h3>
        <span class="p-cat">${esc(t(CATS[p.cat]))}</span>
        <div class="p-price"><b>${fmt(p.price)}</b>${p.was ? `<s>${fmt(p.was)}</s><span class="p-save">${t("Save")} ${fmt(p.was - p.price)}</span>` : ""}</div>
      </div>
    </article>`;
}

function renderGrid() {
  const q = state.search.trim().toLowerCase();
  const visible = PRODUCTS.filter(p => !p.hidden);
  const sale = visible.filter(offPct);
  document.querySelector(".chip-sale").hidden = !sale.length;
  document.querySelector(".chip-saved").hidden = !saved.size && state.filter !== "saved";
  if (state.filter === "sale" && !sale.length) setFilter("all", false);

  const inFilter = p => state.filter === "all" ? true : state.filter === "sale" ? offPct(p) > 0 : state.filter === "saved" ? saved.has(p.id) : p.cat === state.filter;
  const matches = p => !q || [p.name, p.ur, p.desc, p.descUr, CATS[p.cat], t(CATS[p.cat]), p.badge].some(x => (x || "").toLowerCase().includes(q));
  const order = p => CAT_ORDER.indexOf(p.cat);
  const list = visible.filter(p => inFilter(p) && matches(p) && PRICE_RANGES[state.price](p))
    .sort((a, b) => state.sort === "low" ? a.price - b.price : state.sort === "high" ? b.price - a.price
      : state.sort === "off" ? offPct(b) - offPct(a) : order(a) - order(b));

  // Heading & intro for the chosen category (also helps Google understand the page)
  const title = q ? `${t("results for")} “${state.search.trim()}”` : state.filter === "all" ? t("Shop All") : state.filter === "sale" ? t("Special Offers")
    : state.filter === "saved" ? t("Your saved favourites") : t(CATS[state.filter]);
  const intro = state.filter === "sale" ? t("Limited-time discounts on handmade favourites.") : state.filter === "saved" ? t("Tap ♡ on any product to save it here.")
    : CAT_INFO[state.filter] ? catIntro(state.filter)
    : t("Handmade resin jewellery, resin décor, chocolate bouquets, gift hampers and Nikah keepsakes, made to order and delivered all over Pakistan.");
  document.getElementById("shopTitle").textContent = title;
  document.getElementById("shopIntro").textContent = intro;
  document.getElementById("resultCount").textContent = `${list.length} ${t(list.length === 1 ? "item" : "items")}`;
  const active = (q ? 1 : 0) + (state.price !== "all" ? 1 : 0);
  document.querySelector("#filterBtn b").textContent = active ? `(${active})` : (document.getElementById("filterPanel").hidden ? "+" : "−");

  const grid = document.getElementById("productGrid");
  grid.innerHTML = list.length
    ? `<div class="product-grid d-${density}">${list.map(card).join("")}</div>`
    : `<div class="empty"><p>${t(state.filter === "saved" ? "Tap ♡ on any product to save it here." : "No products match your search.")}</p>
       ${q || state.price !== "all" ? `<button type="button" class="see-all" data-clear>${t("Clear search")}</button>` : ""}</div>`;
  document.querySelectorAll(".density [data-cols]").forEach(b => b.setAttribute("aria-pressed", b.dataset.cols === density));
}

function quickAdd(id, picks = {}) {
  current = PRODUCTS.find(p => p.id === id);
  config = { ...current.def };
  (current.fields || []).forEach(fd => { if (fd.kind === "opts" && !config[fd.k]) config[fd.k] = fd.choices[0][0]; });
  Object.assign(config, picks);
  qty = 1;
  cart.push({ id, config: { ...config }, qty: 1, price: unitPrice(), gift: false });
  save();
  toast(`✦ ${pname(current)} ${t("added to your bag")}`);
  const cc = document.getElementById("cartCount");
  cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump");
  setTimeout(openCart, 500);
}
function toggleSaved(id, btn) {
  saved.has(id) ? saved.delete(id) : saved.add(id);
  store.set("cc_saved", [...saved]);
  if (state.filter === "saved") return renderGrid();
  const on = saved.has(id);
  btn.classList.toggle("on", on); btn.textContent = on ? "♥" : "♡"; btn.setAttribute("aria-pressed", on);
  document.querySelector(".chip-saved").hidden = !saved.size;
}

const gridEl = document.getElementById("productGrid");
gridEl.addEventListener("click", e => {
  const el = e.target.closest("[data-fav], [data-pick], [data-add], [data-open], [data-clear], .product");
  if (!el) return;
  if (el.dataset.fav) return toggleSaved(Number(el.dataset.fav), el);
  if (el.dataset.pick) {
    el.parentElement.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === el));
    return;
  }
  if (el.dataset.add) {
    const card = el.closest(".product"), picks = {};
    card.querySelectorAll(".pq-opts .on").forEach(b => { picks[b.dataset.pick] = b.dataset.val; });
    return quickAdd(Number(el.dataset.add), picks);
  }
  if (el.dataset.open) return openProduct(Number(el.dataset.open));
  if (el.hasAttribute("data-clear")) return clearFilters();
  openProduct(Number(el.dataset.id));
});
gridEl.addEventListener("keydown", e => {
  if (e.target.classList.contains("product") && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openProduct(Number(e.target.dataset.id)); }
});

/* ---------- Filter, sort & grid size ---------- */
function toggleFilterPanel(open) {
  const panel = document.getElementById("filterPanel");
  panel.hidden = open === undefined ? !panel.hidden : !open;
  document.getElementById("filterBtn").setAttribute("aria-expanded", !panel.hidden);
  renderGrid();
}
function clearFilters() {
  state.search = ""; state.price = "all";
  document.getElementById("searchInput").value = "";
  document.querySelectorAll("#priceOpts .opt").forEach(b => b.classList.toggle("active", b.dataset.price === "all"));
  renderGrid();
}
function openSearch() {
  document.getElementById("shop").scrollIntoView({ behavior: "smooth" });
  toggleFilterPanel(true);
  setTimeout(() => document.getElementById("searchInput").focus(), 350);
}
document.getElementById("filterBtn").addEventListener("click", () => toggleFilterPanel());
document.getElementById("applyFilters").addEventListener("click", () => { toggleFilterPanel(false); document.getElementById("shop").scrollIntoView({ behavior: "smooth" }); });
document.getElementById("clearFilters").addEventListener("click", clearFilters);
document.getElementById("priceOpts").addEventListener("click", e => {
  const b = e.target.closest("[data-price]"); if (!b) return;
  state.price = b.dataset.price;
  document.querySelectorAll("#priceOpts .opt").forEach(x => x.classList.toggle("active", x === b));
  renderGrid();
});
document.querySelector(".density").addEventListener("click", e => {
  const b = e.target.closest("[data-cols]"); if (!b) return;
  density = b.dataset.cols; store.set("cc_density", density); renderGrid();
});
document.addEventListener("click", e => {   // close the filter panel when tapping elsewhere
  const panel = document.getElementById("filterPanel");
  if (!panel.hidden && !e.target.closest("#filterPanel, #filterBtn, .header")) toggleFilterPanel(false);
});

/* ---------- Customer reviews: auto-sliding carousel + "Write a review" ---------- */
let reviews = [], rvTimer = null, rvPausedUntil = 0, rvRating = 0;
const rvTrack = document.getElementById("rvTrack");
const fmtMonth = d => new Date(d).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB", { month: "short", year: "numeric" });

async function loadReviews() {
  try { const res = await fetch("/api/reviews"); if (res.ok) reviews = (await res.json()).reviews || []; } catch { /* offline: no reviews */ }
  renderReviews();
}
function renderReviews() {
  const has = reviews.length > 0;
  document.getElementById("rvCarousel").hidden = !has;
  document.getElementById("rvProgress").hidden = !has;
  document.getElementById("rvEmpty").hidden = has;
  const sum = document.getElementById("rvSummary");
  if (has) {
    const avg = reviews.reduce((a, r) => a + r.rating, 0) / reviews.length;
    sum.innerHTML = `<span class="rv-stars" aria-hidden="true">${stars(avg)}</span> <b>${avg.toFixed(1)}</b> ${t("out of 5")} · ${reviews.length} ${t(reviews.length === 1 ? "review" : "reviews")}`;
  } else sum.textContent = "";
  rvTrack.innerHTML = reviews.map((r, i) => {
    const p = r.product && PRODUCTS.find(x => x.id === r.product);
    return `<figure class="rv-card" role="group" aria-label="${i + 1} / ${reviews.length}">
      <div class="rv-stars" aria-label="${r.rating} / 5">${stars(r.rating)}</div>
      <blockquote dir="auto">“${esc(r.text)}”</blockquote>
      <figcaption><span class="rv-avatar" aria-hidden="true">${esc([...r.name][0] || "✦").toUpperCase()}</span>
        <span><b dir="auto">${esc(r.name)}</b>${r.city ? `<small dir="auto">${esc(r.city)}</small>` : ""}
        ${p ? `<small class="rv-prod">${esc(pname(p))}</small>` : ""}</span>
        <time datetime="${esc(r.date)}">${fmtMonth(r.date)}</time></figcaption>
    </figure>`;
  }).join("");
  rvTrack.scrollLeft = 0; rvProgress();
  // product list for the form
  const sel = document.getElementById("rvProduct"), keep = sel.value;
  sel.innerHTML = `<option value="">${t("Choose a product")}</option>` +
    PRODUCTS.filter(p => !p.hidden).map(p => `<option value="${p.id}">${esc(pname(p))}</option>`).join("");
  sel.value = keep;
  startReviewAuto();
}
function rvStep(dir) {
  const card = rvTrack.querySelector(".rv-card"); if (!card) return;
  const gap = parseFloat(getComputedStyle(rvTrack).columnGap) || 0;
  const max = rvTrack.scrollWidth - rvTrack.clientWidth;
  let left = rvTrack.scrollLeft + dir * (card.offsetWidth + gap);
  if (dir > 0 && rvTrack.scrollLeft >= max - 4) left = 0;          // after the last review, start again
  if (dir < 0 && rvTrack.scrollLeft <= 4) left = max;
  rvTrack.scrollTo({ left, behavior: "smooth" });
}
function rvProgress() {
  const bar = document.querySelector("#rvProgress span"); if (!bar) return;
  const w = rvTrack.scrollWidth ? (rvTrack.scrollLeft + rvTrack.clientWidth) / rvTrack.scrollWidth : 1;
  bar.style.width = Math.min(100, w * 100) + "%";
}
function startReviewAuto() {
  clearInterval(rvTimer);
  if (reviews.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  rvTimer = setInterval(() => {
    const r = rvTrack.getBoundingClientRect();
    const onScreen = r.bottom > 0 && r.top < innerHeight;
    if (onScreen && !document.hidden && Date.now() > rvPausedUntil && !rvTrack.matches(":hover")) rvStep(1);
  }, 4500);
}
const rvPause = (ms = 8000) => { rvPausedUntil = Date.now() + ms; };
document.querySelector(".rv-prev").addEventListener("click", () => { rvPause(); rvStep(-1); });
document.querySelector(".rv-next").addEventListener("click", () => { rvPause(); rvStep(1); });
rvTrack.addEventListener("scroll", rvProgress, { passive: true });
rvTrack.addEventListener("touchstart", () => rvPause(), { passive: true });
rvTrack.addEventListener("focusin", () => rvPause(15000));
rvTrack.addEventListener("keydown", e => {
  if (e.key === "ArrowRight") { rvPause(); rvStep(1); }
  if (e.key === "ArrowLeft") { rvPause(); rvStep(-1); }
});

// Write a review
function setRating(n) {
  rvRating = n;
  document.querySelectorAll("#rvRate [data-rate]").forEach(b => { b.classList.toggle("on", Number(b.dataset.rate) <= n); b.setAttribute("aria-pressed", Number(b.dataset.rate) === n); });
}
document.getElementById("rvRate").addEventListener("click", e => { const b = e.target.closest("[data-rate]"); if (b) setRating(Number(b.dataset.rate)); });
document.getElementById("rvWriteBtn").addEventListener("click", () => {
  const f = document.getElementById("rvForm");
  f.hidden = false; document.getElementById("rvThanks").hidden = true;
  document.querySelector(".rv-cta").hidden = true;
  f.scrollIntoView({ behavior: "smooth", block: "center" });
  setTimeout(() => document.querySelector("#rvRate [data-rate='5']").focus({ preventScroll: true }), 400);
});
document.getElementById("rvCancel").addEventListener("click", () => {
  document.getElementById("rvForm").hidden = true; document.querySelector(".rv-cta").hidden = false;
});
document.getElementById("rvForm").addEventListener("submit", async e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const err = msg => { document.getElementById("rvError").textContent = t(msg); };
  if (!rvRating) return err("Please choose a star rating.");
  if (!v("rvName")) { document.getElementById("rvName").focus(); return err("Please enter your name."); }
  if (v("rvText").length < 10) { document.getElementById("rvText").focus(); return err("Please write a few words about your order (at least 10 characters)."); }
  err("");
  const btn = document.getElementById("rvSubmit"), label = btn.textContent;
  btn.disabled = true; btn.textContent = t("Sending…");
  try {
    const res = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: v("rvName"), city: v("rvCity"), rating: rvRating, product: v("rvProduct") || null, text: v("rvText"), website: v("rvWebsite") }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Could not send your review. Please try again.");
    e.target.reset(); setRating(0);
    e.target.hidden = true;
    document.getElementById("rvThanks").hidden = false;
    document.querySelector(".rv-cta").hidden = false;
  } catch (ex) {
    document.getElementById("rvError").textContent = ex.message === "Failed to fetch" ? t("Could not send your review. Please try again.") : t(ex.message);
  } finally { btn.disabled = false; btn.textContent = label; }
});

/* ---------- Structured data for Google (products with prices) ---------- */
function productSchema() {
  const base = location.origin + "/";
  const abs = u => new URL(u, base).href;
  const items = PRODUCTS.filter(p => !p.hidden).map((p, i) => {
    const pics = photos(p).map(abs);
    return { "@type": "ListItem", position: i + 1, item: {
      "@type": "Product", name: p.name, description: p.desc, category: CATS[p.cat], url: `${base}#product-${p.id}`,
      ...(pics.length ? { image: pics } : {}),
      brand: { "@type": "Brand", name: "Creative Creations" },
      offers: { "@type": "Offer", price: String(p.price), priceCurrency: "PKR", availability: "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition", url: `${base}#product-${p.id}`,
        seller: { "@type": "Organization", name: "Creative Creations" } },
    } };
  });
  let el = document.getElementById("productSchema");
  if (!el) { el = document.createElement("script"); el.type = "application/ld+json"; el.id = "productSchema"; document.head.appendChild(el); }
  el.textContent = JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", name: "Creative Creations handmade gifts and resin jewellery", itemListElement: items });
}

/* ---------- Personalisation modal ---------- */
function openProduct(id) {
  current = PRODUCTS.find(p => p.id === id);
  config = { ...current.def };
  qty = 1; view = current.type === "photo" && photos(current).length ? 0 : "design";
  document.getElementById("qty").textContent = 1;
  document.getElementById("giftwrap").checked = false;
  document.getElementById("mCat").textContent = t(CATS[current.cat]);
  document.getElementById("mTitle").textContent = pname(current);
  document.getElementById("mRating").innerHTML = `<span>✦ ${t("Handmade to order")}</span>`;
  document.getElementById("mDesc").textContent = pdesc(current);
  document.getElementById("previewNote").textContent = current.type === "photo"
    ? t("✦ Handmade to your choices. We confirm the design on WhatsApp.") : t("✦ Live preview: your piece is handmade to match");
  buildForm();
  updatePreview();
  // Only digital products show a delivery note (the file arrives on WhatsApp within 48 hours).
  const digital = current.def.format === "Digital PDF", box = document.getElementById("delivery");
  box.hidden = !digital;
  box.innerHTML = digital ? `⚡ ${t("Order now, receive your <b>digital file within 48 hours</b>")}` : "";
  show("modal"); show("overlay");
  document.getElementById("modal").scrollTop = 0;
  history.replaceState(null, "", "#product-" + id);   // shareable link to this product
}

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
    const table = CERT_FORMAT_PRICES[current.id === 17 ? "luxury" : "standard"];
    p += table[config.format] - table[current.def.format];
  }
  if (current.type === "wall") p += { S: 0, M: 1500, L: 3500 }[config.size];
  if (current.type === "photo") current.fields.forEach(fd => {
    if (fd.kind === "opts") p += (fd.choices.find(ch => ch[0] === config[fd.k]) || [])[2] || 0;
  });
  return p;
}

function updatePreview(fromInput = true) {
  const pv = document.getElementById("preview"), pics = photos(current);
  const isPhoto = current.type === "photo";
  // Drawn products jump back to the live design when the customer types; photo products stay on the photo.
  if (fromInput && !isPhoto) view = "design";
  if (view !== "design" && !pics[view]) view = isPhoto && pics.length ? 0 : "design";
  if (view === "design") {
    pv.className = "preview " + bgClass(current, config);
    pv.style.cssText = bgStyle(current, config);
    pv.innerHTML = art(current, config, "preview");
  } else {
    pv.className = "preview"; pv.style.cssText = "";
    const txt = isPhoto ? (current.fields || []).filter(fd => fd.kind === "text").map(fd => config[fd.k]).filter(Boolean).join(" · ") : "";
    pv.innerHTML = `<img class="p-photo" src="${esc(pics[view])}" alt="${esc(pname(current))}">` + (txt ? `<div class="pv-ribbon">✦ <span></span></div>` : "");
    if (txt) pv.querySelector(".pv-ribbon span").textContent = txt;
  }
  const thumb = (v, inner) => `<button type="button" class="thumb ${view === v ? "active" : ""}" onclick="showView(${JSON.stringify(v).replace(/"/g, "'")})">${inner}</button>`;
  const picThumbs = pics.map((src, i) => thumb(i, `<img src="${esc(src)}" alt="${t("Photo")} ${i + 1}">`));
  document.getElementById("thumbs").innerHTML = isPhoto
    ? (pics.length > 1 ? picThumbs.join("") : "")
    : (pics.length ? [thumb("design", `✦ ${t("Your design")}`), ...picThumbs].join("") : "");
  const price = unitPrice();
  // The old price moves up by the same amount as the chosen options, so the discount stays correct.
  const was = offPct(current) ? current.was + (price - current.price) : 0;
  document.getElementById("mPrice").innerHTML = fmt(price) + (was ? `<s>${fmt(was)}</s><span class="m-off">${offPct(current)}% ${t("OFF")}</span>` : "");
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
  document.getElementById("shipMsg").innerHTML = `🚚 ${t("Delivery charges")}: <b>${fmt(DELIVERY_FEE)}</b> · ${t("all over Pakistan")}`;
  document.getElementById("drawerItems").innerHTML = cart.length ? cart.map((it, i) => {
    const p = PRODUCTS.find(x => x.id === it.id);
    return `<div class="ci">
      <div class="ci-img ${bgClass(p, it.config)}" style="${bgStyle(p, it.config)}">${photos(p).length ? `<img class="p-photo" src="${esc(photos(p)[0])}" alt="">` : `<div style="transform:scale(.32);width:300%;height:300%;display:grid;place-items:center">${art(p, it.config)}</div>`}</div>
      <div><h4>${esc(pname(p))}</h4><p>${esc(summary(p, it.config))}${it.gift ? " · " + t("Gift note") : ""}</p><p>${t("Qty")} ${it.qty}</p></div>
      <div class="ci-right"><b>${fmt(it.price * it.qty)}</b><br><button onclick="removeItem(${i})">${t("Remove")}</button></div></div>`;
  }).join("") : `<div class="empty-bag"><div>${t("Your bag is empty")}</div><p>${t("Find something made just for you.")}</p></div>`;
}
/* ---------- WhatsApp checkout ---------- */
let orderText = "";
function totals() {
  const sub = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const ship = cart.length ? DELIVERY_FEE : 0;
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
        <div><span>${t("Delivery")}</span><b>${fmt(ship)}</b></div>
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
      const p = PRODUCTS.find(x => x.id === it.id), opts = summary(p, it.config);
      // WhatsApp can't attach pictures from a website, so each item carries a link to its photo
      // (WhatsApp shows a preview of it), or to the product page when there is no photo yet.
      const pic = photos(p)[0];
      const link = pic ? `   Photo: ${new URL(pic, location.origin).href}` : `   Link: ${location.origin}/#product-${p.id}`;
      return [`${i + 1}. ${p.name} x${it.qty}: ${fmt(it.price * it.qty)}`, ...(opts ? [`   ${opts}`] : []),
        ...extra(it.config).map(x => "   " + x), ...(it.gift ? ["   + Handwritten gift note"] : []), link];
    }), "",
    `Subtotal: ${fmt(sub)}`, `Delivery: ${fmt(ship)}`, `Total: ${fmt(total)}`, "",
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
function closeAll() {
  ["modal", "drawer", "overlay"].forEach(id => document.getElementById(id).classList.remove("show"));
  if (location.hash.startsWith("#product-")) history.replaceState(null, "", location.pathname + location.search);
}
function toggleMenu(force) {
  const open = document.getElementById("nav").classList.toggle("open", force);
  document.body.classList.toggle("menu-open", open);
  document.querySelector(".menu-btn").setAttribute("aria-expanded", open);
}
// Phone menu: close it when a link is tapped or when tapping outside it.
document.getElementById("nav").addEventListener("click", e => { if (e.target.closest("a")) toggleMenu(false); });
document.addEventListener("click", e => {
  if (document.body.classList.contains("menu-open") && !e.target.closest("#nav, .menu-btn")) toggleMenu(false);
});
// Header height, so the sticky shop filters sit right under the header.
const setHeaderH = () => document.documentElement.style.setProperty("--hdr", document.querySelector(".header").offsetHeight + "px");
addEventListener("resize", setHeaderH); setHeaderH();
/* ---------- Custom idea → WhatsApp ---------- */
document.getElementById("ideaForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = id => document.getElementById(id).value.trim();
  const idea = v("ideaText");
  if (!idea) { document.getElementById("ideaText").focus(); toast(t("Please describe your idea first.")); return; }
  const date = v("ideaDate") ? new Date(v("ideaDate") + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
  const msg = ["Assalam o Alaikum Creative Creations! I'd like a custom order.", "",
    v("ideaName") ? `Name: ${v("ideaName")}` : null, `Occasion: ${v("ideaOccasion")}`, `Idea: ${idea}`,
    date ? `Needed by: ${date}` : null, "",
    "Please share your suggestions and a price estimate."].filter(x => x !== null).join("\n");
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`, "_blank", "noopener");
});

function toast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  clearTimeout(t._t); t._t = setTimeout(() => t.classList.remove("show"), 2800);
}
function setFilter(f, render = true) {
  state.filter = f;
  document.querySelectorAll("#filters .chip").forEach(c => c.classList.toggle("active", c.dataset.filter === f));
  if (render) renderGrid();
}
let io;
function observeReveal() {
  io = io || new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .1 });
  document.querySelectorAll(".reveal:not(.in)").forEach(el => io.observe(el));
}

/* ---------- Init ---------- */
document.querySelectorAll("[data-filter]").forEach(el => el.addEventListener("click", () => {
  setFilter(el.dataset.filter);
  // Switching category while scrolled down the grid: jump back to the top of the products.
  const shop = document.getElementById("shop");
  if (el.closest("#filters") && shop.getBoundingClientRect().top < -50) shop.scrollIntoView({ behavior: "smooth" });
}));
document.getElementById("searchInput").addEventListener("input", e => { state.search = e.target.value; renderGrid(); });
document.getElementById("sortSelect").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeAll(); toggleMenu(false); } });
document.querySelectorAll(".section-head, .step, .review, .cat, .story-text").forEach(el => el.classList.add("reveal"));
// Load the admin panel's changes (prices, photos, new products), then draw the shop.
async function loadCatalog() {
  try {
    const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 5000);
    const res = await fetch("/api/catalog", { signal: ctl.signal }); clearTimeout(timer);
    if (res.ok) applyCatalog((await res.json()).catalog);
  } catch { /* offline or no API: show the built-in catalogue */ }
  cart = cart.filter(it => PRODUCTS.some(p => p.id === it.id && !p.hidden));
}
observeReveal();
loadCatalog().then(() => {
  applyLang(); productSchema(); loadReviews();
  document.getElementById("productGrid").removeAttribute("aria-busy");
  // Open a product from a shared link such as creativecreations.site/#product-5
  const m = location.hash.match(/^#product-(\d+)$/);
  const p = m && PRODUCTS.find(x => x.id === Number(m[1]) && !x.hidden);
  if (p) { document.getElementById("shop").scrollIntoView(); openProduct(p.id); }
});
