/* ============ Creative Creations: admin panel ============ */
// Uses products.js for the built-in catalogue; changes are saved through /api/catalog.

const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
const BASE = structuredClone(PRODUCTS);        // built-in products, before any admin changes
const PW_KEY = "cc_admin_pw";

let password = sessionStorage.getItem(PW_KEY) || "";
let catalog = { items: [] }, etag = null;
let editing = null;                             // { id, isNew, images, uploaded: Set }
let uploadsRunning = 0;

/* ---------- Server calls ---------- */
async function api(path, options = {}) {
  const res = await fetch(path, { ...options, headers: { "x-admin-password": password, ...(options.headers || {}) } });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "/api/login") { logout("Your session ended. Please log in again."); throw new Error("Wrong password."); }
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/* ---------- Login ---------- */
$("loginForm").addEventListener("submit", async e => {
  e.preventDefault();
  const btn = e.target.querySelector("button");
  password = $("password").value;
  $("loginError").textContent = ""; btn.disabled = true;
  try {
    await api("/api/login", { method: "POST" });
    sessionStorage.setItem(PW_KEY, password);
    await start();
  } catch (err) {
    $("loginError").textContent = err.message === "Failed to fetch" ? "Can't reach the server. Is it running?" : err.message;
  } finally { btn.disabled = false; }
});
$("logoutBtn").addEventListener("click", () => logout());
function logout(msg = "") {
  sessionStorage.removeItem(PW_KEY); password = "";
  closeEditor(true);
  $("listView").hidden = true; $("reviewsView").hidden = true; $("tabs").hidden = true; $("headActions").hidden = true; $("loginView").hidden = false;
  $("password").value = ""; $("loginError").textContent = msg;
}

async function start() {
  const data = await api("/api/catalog?fresh=" + Date.now(), { cache: "no-store" });
  catalog = data.catalog || { items: [] }; etag = data.etag || null;
  rebuild();
  $("loginView").hidden = true; $("headActions").hidden = false; $("tabs").hidden = false;
  showTab(sessionStorage.getItem("cc_admin_tab") || "listView");
  loadAdminReviews();
  render();
}

/* ---------- Products ---------- */
function rebuild() {
  PRODUCTS.length = 0;
  structuredClone(BASE).forEach(p => PRODUCTS.push(p));
  applyCatalog(catalog);
}
const catName = c => CATS[c] || c;
const img = p => (p.images || [])[0];
const rs = n => "Rs " + Number(n).toLocaleString("en-PK");
const offPct = p => p.was && p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : 0;

Object.entries(CATS).forEach(([k, v]) => {
  $("catFilter").insertAdjacentHTML("beforeend", `<option value="${k}">${esc(v)}</option>`);
  $("fCat").insertAdjacentHTML("beforeend", `<option value="${k}">${esc(v)}</option>`);
});
$("search").addEventListener("input", render);
$("catFilter").addEventListener("change", render);

function render() {
  const q = $("search").value.trim().toLowerCase(), cat = $("catFilter").value;
  const list = PRODUCTS.filter(p => (cat === "all" || p.cat === cat || (cat === "sale" && offPct(p))) && (!q || p.name.toLowerCase().includes(q)));
  const onSale = PRODUCTS.filter(p => !p.hidden && offPct(p)).length;
  const hidden = PRODUCTS.filter(p => p.hidden).length;
  $("countLine").textContent = `${PRODUCTS.length} products · ${PRODUCTS.length - hidden} on the shop` + (hidden ? ` · ${hidden} hidden` : "") + (onSale ? ` · ${onSale} on sale` : "");
  $("grid").innerHTML = list.length ? list.map(p => `
    <article class="ad-item ${p.hidden ? "is-hidden" : ""}">
      <div class="ad-thumb">${offPct(p) ? `<span class="ad-off">-${offPct(p)}%</span>` : ""}${img(p) ? `<img src="${esc(img(p))}" alt="" loading="lazy">${p.images.length > 1 ? `<span class="ad-count">${p.images.length} photos</span>` : ""}`
        : `<span>${esc(p.icon || "✦")}</span><span class="ad-nophoto">No photo yet</span>`}</div>
      <div class="ad-info">
        <h3>${esc(p.name)}</h3>
        <div class="ad-meta"><span>${esc(catName(p.cat))}</span><span class="ad-price"><b>${rs(p.price)}</b>${p.was ? `<s>${rs(p.was)}</s>` : ""}</span></div>
        <div class="ad-meta"><span class="ad-pill ${p.hidden ? "off" : ""}">${p.hidden ? "Hidden" : "On the shop"}</span>${offPct(p) ? `<span class="ad-pill sale">${offPct(p)}% OFF</span>` : ""}${p.builtin ? "" : `<span class="ad-pill new">Added by you</span>`}</div>
        <div class="ad-actions">
          <button type="button" class="ad-edit" data-edit="${p.id}">Edit</button>
          <button type="button" data-toggle="${p.id}">${p.hidden ? "Show" : "Hide"}</button>
        </div>
      </div>
    </article>`).join("") : `<p class="ad-empty">No products found.</p>`;
}
$("grid").addEventListener("click", e => {
  const edit = e.target.closest("[data-edit]"), toggle = e.target.closest("[data-toggle]");
  if (edit) openEditor(Number(edit.dataset.edit));
  if (toggle) toggleHidden(Number(toggle.dataset.toggle), toggle);
});

/* ---------- Saving ---------- */
function snapshot(p) {
  return { id: p.id, name: p.name, nameUr: p.nameUr || "", cat: p.cat, price: p.price,
    was: p.was || null, badge: p.badge || "", desc: p.desc || "", descUr: p.descUr || "", icon: p.icon || "", images: p.images || [], hidden: !!p.hidden };
}
async function saveItems(items) {
  const data = await api("/api/catalog", { method: "PUT", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ catalog: { items }, etag }) });
  catalog = data.catalog; etag = data.etag;
  rebuild(); render();
}
function withItem(item) {
  const items = catalog.items.filter(i => i.id !== item.id);
  const at = catalog.items.findIndex(i => i.id === item.id);
  items.splice(at < 0 ? items.length : at, 0, item);
  return items;
}
async function toggleHidden(id, btn) {
  const p = PRODUCTS.find(x => x.id === id);
  btn.disabled = true;
  try {
    await saveItems(withItem({ ...snapshot(p), hidden: !p.hidden }));
    toast(p.hidden ? "Hidden from the shop." : "Now showing on the shop.");
  } catch (err) { toast(err.message); btn.disabled = false; }
}

/* ---------- Editor ---------- */
$("addBtn").addEventListener("click", () => openEditor(null));
$("closeBtn").addEventListener("click", () => closeEditor());
$("cancelBtn").addEventListener("click", () => closeEditor());
$("overlay").addEventListener("click", () => closeEditor());
document.addEventListener("keydown", e => { if (e.key === "Escape" && editing) closeEditor(); });

function openEditor(id) {
  const isNew = id === null;
  const p = isNew
    ? { id: Math.max(1000, ...PRODUCTS.map(x => x.id)) + 1, name: "", cat: $("catFilter").value === "all" ? "gifts" : $("catFilter").value,
        price: "", desc: "", icon: "🎁", images: [], builtin: false }
    : PRODUCTS.find(x => x.id === id);
  editing = { id: p.id, isNew, builtin: !!p.builtin, images: [...(p.images || [])], uploaded: new Set() };
  $("edTitle").textContent = isNew ? "Add product" : "Edit product";
  $("fName").value = p.name || "";
  $("fNameUr").value = isNew ? "" : (p.nameUr || (p.ur && p.ur !== p.name ? p.ur : ""));
  const onSale = !isNew && p.was && p.was > p.price;
  $("fRegular").value = isNew ? "" : (onSale ? p.was : p.price);
  $("fSale").value = onSale ? p.price : "";
  syncOff();
  $("fCat").value = p.cat;
  $("fBadge").value = p.badge || "";
  $("fDesc").value = p.desc || "";
  $("fDescUr").value = p.descUr || "";
  $("fIcon").value = p.icon || "";
  $("iconField").hidden = !!p.type && p.type !== "photo";   // drawn products (certificates, plates…) have their own artwork
  $("fVisible").checked = !p.hidden;
  $("deleteBtn").hidden = isNew || p.builtin;
  const certNote = p.type === "cert" ? `This is the price for the "${p.def.format}" option. The other formats keep the same price difference.` : "";
  $("priceNote").textContent = certNote; $("priceNote").hidden = !certNote;
  $("saveError").textContent = ""; $("uploadStatus").textContent = "";
  renderPhotos();
  $("overlay").hidden = false; $("editor").hidden = false;
  $("fName").focus();
}

async function closeEditor(force = false) {
  if (!editing) return;
  if (!force && uploadsRunning) { toast("Please wait for the photos to finish uploading."); return; }
  // Photos uploaded in this editor but not saved to the product are removed again.
  const unsaved = [...editing.uploaded];
  editing = null;
  $("overlay").hidden = true; $("editor").hidden = true;
  if (unsaved.length && password) api("/api/upload", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ urls: unsaved }) }).catch(() => {});
}

/* ---------- Price & discount ---------- */
// Regular price + optional sale price. "% off" is a helper that fills in the sale price.
const num = id => $(id).value === "" ? null : Number($(id).value);
function syncOff() {      // sale price changed: show the matching % off
  const reg = num("fRegular"), sale = num("fSale");
  $("fOff").value = reg > 0 && sale !== null && sale < reg ? Math.round((1 - sale / reg) * 100) : "";
  pricePreview();
}
function applyOff() {     // % off changed: work out the sale price
  const reg = num("fRegular"), off = num("fOff");
  $("fSale").value = reg > 0 && off > 0 && off < 100 ? Math.round(reg * (1 - off / 100)) : "";
  pricePreview();
}
function pricePreview() {
  const reg = num("fRegular"), sale = num("fSale");
  const el = $("pricePreview");
  if (!(reg >= 0) || reg === null) { el.innerHTML = ""; return; }
  if (sale !== null && sale >= reg) { el.innerHTML = `<span class="warn">Sale price must be lower than the regular price.</span>`; return; }
  el.innerHTML = sale !== null
    ? `Customers see: <b>${rs(sale)}</b> <s>${rs(reg)}</s> <span class="ad-pill sale">${Math.round((1 - sale / reg) * 100)}% OFF</span> · they save ${rs(reg - sale)}`
    : `Customers see: <b>${rs(reg)}</b> (no discount)`;
}
$("fRegular").addEventListener("input", () => (num("fOff") ? applyOff() : syncOff()));
$("fOff").addEventListener("input", applyOff);
$("fSale").addEventListener("input", syncOff);
document.querySelector(".ed-quick").addEventListener("click", e => {
  const b = e.target.closest("[data-off]"); if (!b) return;
  $("fOff").value = b.dataset.off; applyOff();
});

function renderPhotos() {
  const imgs = editing.images;
  $("photos").innerHTML = imgs.map((src, i) => `
    <div class="ed-photo">
      <img src="${esc(src)}" alt="Photo ${i + 1}">
      ${i === 0 ? `<span class="ed-cover">Main photo</span>` : ""}
      <div class="ed-btns">
        <button type="button" data-move="${i}" data-dir="-1" aria-label="Move left" ${i === 0 ? "disabled" : ""}>←</button>
        <button type="button" class="ed-rm" data-remove="${i}" aria-label="Remove photo">✕</button>
        <button type="button" data-move="${i}" data-dir="1" aria-label="Move right" ${i === imgs.length - 1 ? "disabled" : ""}>→</button>
      </div>
    </div>`).join("") + Array.from({ length: uploadsRunning }, () => `<div class="ed-photo uploading">Uploading…</div>`).join("");
  $("uploadLabel").hidden = imgs.length + uploadsRunning >= 8;
}
$("photos").addEventListener("click", e => {
  const mv = e.target.closest("[data-move]"), rm = e.target.closest("[data-remove]");
  const imgs = editing.images;
  if (mv) { const i = Number(mv.dataset.move), j = i + Number(mv.dataset.dir); [imgs[i], imgs[j]] = [imgs[j], imgs[i]]; }
  if (rm) imgs.splice(Number(rm.dataset.remove), 1);
  renderPhotos();
});

/* ---------- Photo upload ---------- */
// Shrinks photos to max 1600px JPEG so uploads are quick and stay under the 4 MB limit.
async function resize(file) {
  let source;
  try { source = await createImageBitmap(file); }
  catch { throw new Error(`"${file.name}" could not be read. Please use a JPG or PNG photo.`); }
  const scale = Math.min(1, 1600 / Math.max(source.width, source.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(source.width * scale); canvas.height = Math.round(source.height * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  for (const q of [0.85, 0.72, 0.6]) {
    const out = await new Promise(r => canvas.toBlob(r, "image/jpeg", q));
    if (out && out.size < 3.8 * 1024 * 1024) return out;
  }
  throw new Error(`"${file.name}" is too large.`);
}
$("fileInput").addEventListener("change", async e => {
  const session = editing;
  const files = [...e.target.files].slice(0, 8 - session.images.length - uploadsRunning);
  e.target.value = "";
  if (!files.length) return;
  $("uploadStatus").textContent = "";
  uploadsRunning += files.length; renderPhotos();
  for (const file of files) {
    try {
      const body = await resize(file);
      const { url } = await api("/api/upload", { method: "POST", headers: { "Content-Type": "image/jpeg" }, body });
      session.uploaded.add(url);
      session.images.push(url);
    } catch (err) {
      $("uploadStatus").textContent = err.message;
    } finally {
      uploadsRunning--;
      if (editing === session) renderPhotos();
    }
  }
});

$("editForm").addEventListener("submit", async e => {
  e.preventDefault();
  if (uploadsRunning) { $("saveError").textContent = "Please wait for the photos to finish uploading."; return; }
  const name = $("fName").value.trim(), reg = num("fRegular"), sale = num("fSale");
  if (!name) { $("saveError").textContent = "Please enter a product name."; $("fName").focus(); return; }
  if (reg === null || !Number.isFinite(reg) || reg < 0) { $("saveError").textContent = "Please enter a valid regular price."; $("fRegular").focus(); return; }
  if (sale !== null && (!Number.isFinite(sale) || sale < 0 || sale >= reg)) { $("saveError").textContent = "Sale price must be lower than the regular price (or leave it empty)."; $("fSale").focus(); return; }
  const price = sale !== null ? sale : reg, was = sale !== null ? Math.round(reg) : null;
  const item = { id: editing.id, name, nameUr: $("fNameUr").value.trim(), cat: $("fCat").value, price: Math.round(price), was,
    badge: $("fBadge").value.trim(), desc: $("fDesc").value.trim(), descUr: $("fDescUr").value.trim(),
    icon: $("fIcon").value.trim(), images: editing.images, hidden: !$("fVisible").checked };
  const btn = $("saveBtn"); btn.disabled = true; $("saveError").textContent = "";
  try {
    await saveItems(withItem(item));
    editing.uploaded = new Set([...editing.uploaded].filter(u => !item.images.includes(u)));
    closeEditor(true);
    toast("Saved ✓ The shop shows the change within about a minute.");
  } catch (err) { $("saveError").textContent = err.message; }
  finally { btn.disabled = false; }
});

$("deleteBtn").addEventListener("click", async () => {
  const p = PRODUCTS.find(x => x.id === editing.id);
  if (!confirm(`Delete "${p.name}"? This removes it and its photos from the shop.`)) return;
  try {
    await saveItems(catalog.items.filter(i => i.id !== p.id));
    closeEditor(true);
    toast("Product deleted.");
  } catch (err) { $("saveError").textContent = err.message; }
});

/* ---------- Helpers ---------- */
function toast(msg) {
  const el = $("toast");
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ---------- Tabs ---------- */
function showTab(id) {
  ["listView", "reviewsView"].forEach(v => { $(v).hidden = v !== id; });
  document.querySelectorAll("#tabs [data-tab]").forEach(b => b.classList.toggle("on", b.dataset.tab === id));
  sessionStorage.setItem("cc_admin_tab", id);
}
$("tabs").addEventListener("click", e => { const b = e.target.closest("[data-tab]"); if (b) showTab(b.dataset.tab); });

/* ---------- Reviews ---------- */
let adminReviews = [];
const stars = n => "★".repeat(n) + "☆".repeat(5 - n);
const STATUS = { pending: ["Waiting for approval", "wait"], approved: ["On the shop", ""], hidden: ["Hidden", "off"] };

async function loadAdminReviews() {
  try { adminReviews = (await api("/api/reviews?all=1&t=" + Date.now(), { cache: "no-store" })).reviews || []; }
  catch (err) { $("rvList").innerHTML = `<p class="ad-empty">${esc(err.message)}</p>`; return; }
  renderReviews();
}
function renderReviews() {
  const f = $("rvFilter").value;
  const count = s => adminReviews.filter(r => r.status === s).length;
  const pending = count("pending");
  $("pendingBadge").textContent = pending; $("pendingBadge").hidden = !pending;
  $("rvCountLine").textContent = `${adminReviews.length} reviews · ${count("approved")} on the shop` + (pending ? ` · ${pending} waiting for approval` : "");
  const list = adminReviews.filter(r => f === "all" || r.status === f);
  $("rvList").innerHTML = list.length ? list.map(r => {
    const p = r.product && PRODUCTS.find(x => x.id === r.product);
    const [label, cls] = STATUS[r.status] || STATUS.hidden;
    return `<article class="rv-item ${r.status}">
      <div class="rv-item-head">
        <span class="rv-item-stars" aria-label="${r.rating} stars">${stars(r.rating)}</span>
        <span class="ad-pill ${cls}">${label}</span>
      </div>
      <p class="rv-item-text" dir="auto">“${esc(r.text)}”</p>
      <p class="rv-item-meta"><b dir="auto">${esc(r.name)}</b>${r.city ? ` · <span dir="auto">${esc(r.city)}</span>` : ""}${p ? ` · ${esc(p.name)}` : ""}
        · ${new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })} · ${r.source === "admin" ? "Added by you" : "Written on the shop"}</p>
      <div class="ad-actions">
        ${r.status !== "approved" ? `<button type="button" class="ad-edit" data-rv="approve" data-id="${esc(r.id)}">Approve</button>` : `<button type="button" data-rv="hide" data-id="${esc(r.id)}">Hide</button>`}
        <button type="button" class="ad-del" data-rv="delete" data-id="${esc(r.id)}">Delete</button>
      </div>
    </article>`;
  }).join("") : `<p class="ad-empty">${f === "pending" ? "No reviews are waiting for approval." : "No reviews yet. Add the ones customers sent you with + Add review."}</p>`;
}
$("rvFilter").addEventListener("change", renderReviews);
$("rvList").addEventListener("click", async e => {
  const b = e.target.closest("[data-rv]"); if (!b) return;
  const op = b.dataset.rv;
  if (op === "delete" && !confirm("Delete this review? This cannot be undone.")) return;
  b.disabled = true;
  try {
    adminReviews = (await api("/api/reviews", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op, id: b.dataset.id }) })).reviews;
    renderReviews();
    toast(op === "approve" ? "Approved ✓ It shows on the shop within a minute." : op === "hide" ? "Hidden from the shop." : "Review deleted.");
  } catch (err) { toast(err.message); b.disabled = false; }
});

// Add a review (for reviews received on WhatsApp / Instagram)
$("rvAddBtn").addEventListener("click", () => {
  $("raProduct").innerHTML = `<option value="">None</option>` + PRODUCTS.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
  $("raDate").value = new Date().toISOString().slice(0, 10);
  $("raError").textContent = "";
  $("rvAddForm").hidden = false; $("raName").focus();
});
$("raCancel").addEventListener("click", () => { $("rvAddForm").reset(); $("rvAddForm").hidden = true; });
$("rvAddForm").addEventListener("submit", async e => {
  e.preventDefault();
  const review = { name: $("raName").value.trim(), city: $("raCity").value.trim(), rating: Number($("raRating").value),
    product: $("raProduct").value || null, date: $("raDate").value, text: $("raText").value.trim() };
  if (!review.name) { $("raError").textContent = "Please enter the customer's name."; return $("raName").focus(); }
  if (review.text.length < 10) { $("raError").textContent = "Please paste the review text (at least 10 characters)."; return $("raText").focus(); }
  const btn = $("raSave"); btn.disabled = true; $("raError").textContent = "";
  try {
    adminReviews = (await api("/api/reviews", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: "add", review }) })).reviews;
    e.target.reset(); e.target.hidden = true;
    $("rvFilter").value = "all"; renderReviews();
    toast("Review added ✓ It shows on the shop within a minute.");
  } catch (err) { $("raError").textContent = err.message; }
  finally { btn.disabled = false; }
});

if (password) start().catch(() => logout());
