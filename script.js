// Brewline - a small store front built with plain HTML, CSS and JS.
// Products live in the array below, so adding a new one is just a new object.

const FREE_SHIPPING = 999;
const SHIPPING_FEE = 79;

const products = [
  { id: 1,  name: "Ethiopia Guji, washed",   cat: "beans", price: 620,  note: "Blueberry, jasmine, 250g", bg: "#dfe5ff", fg: "#2a45f0", tag: "New" },
  { id: 2,  name: "Coorg Estate Medium",     cat: "beans", price: 480,  note: "Chocolate, toasted nuts, 250g", bg: "#f6e3c4", fg: "#7a4a1d" },
  { id: 3,  name: "Chikmagalur Peaberry",    cat: "beans", price: 540,  note: "Caramel, orange peel, 250g", bg: "#ffe0d6", fg: "#b5482a" },
  { id: 4,  name: "Monsoon Malabar",         cat: "beans", price: 510,  note: "Earthy, low acidity, 250g", bg: "#e3ecd9", fg: "#4b6b34", tag: "Staff pick" },
  { id: 5,  name: "V60 Ceramic Dripper",     cat: "gear",  price: 1450, note: "Size 02, makes 1 to 4 cups", bg: "#dfe5ff", fg: "#17212b" },
  { id: 6,  name: "French Press 600ml",      cat: "gear",  price: 1890, note: "Double-wall steel, keeps heat", bg: "#e8e8e8", fg: "#17212b" },
  { id: 7,  name: "Aeropress Classic",       cat: "gear",  price: 2990, note: "Comes with 350 filters", bg: "#f6e3c4", fg: "#17212b", tag: "Popular" },
  { id: 8,  name: "Hand Grinder, steel burr",cat: "gear",  price: 3499, note: "Adjustable, fits a backpack", bg: "#ffe0d6", fg: "#17212b" },
  { id: 9,  name: "Speckle Mug, blue",       cat: "mugs",  price: 650,  note: "Handmade stoneware, 300ml", bg: "#dfe5ff", fg: "#2a45f0" },
  { id: 10, name: "Speckle Mug, sand",       cat: "mugs",  price: 650,  note: "Handmade stoneware, 300ml", bg: "#f4ecd8", fg: "#b08a4a" },
  { id: 11, name: "Glass Cup Set of 2",      cat: "mugs",  price: 890,  note: "Double-wall, 200ml each", bg: "#e3ecd9", fg: "#4b6b34" },
  { id: 12, name: "Travel Tumbler 350ml",    cat: "mugs",  price: 1190, note: "Leak-proof lid", bg: "#e8e8e8", fg: "#17212b" }
];

// quick little drawings so we don't need image files
function icon(cat, color) {
  const shapes = {
    beans: `<path d="M20 12h40l6 14v46a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V26z" fill="${color}"/><rect x="26" y="38" width="28" height="22" rx="4" fill="#fff" opacity=".85"/><path d="M20 12h40" stroke="#fff" stroke-width="3" opacity=".6"/>`,
    gear:  `<path d="M14 20h52L50 56H30z" fill="${color}"/><rect x="28" y="58" width="24" height="6" rx="2" fill="${color}"/><rect x="22" y="64" width="36" height="12" rx="3" fill="${color}" opacity=".6"/>`,
    mugs:  `<path d="M16 26h40v30a14 14 0 0 1-14 14H30a14 14 0 0 1-14-14z" fill="${color}"/><path d="M56 34h6a8 8 0 0 1 0 18h-6" fill="none" stroke="${color}" stroke-width="5"/>`
  };
  return `<svg viewBox="0 0 80 84" aria-hidden="true">${shapes[cat]}</svg>`;
}

const money = n => "₹" + n.toLocaleString("en-IN");
const $ = id => document.getElementById(id);

let cart = loadCart();
let filter = "all";

function loadCart() {
  try { return JSON.parse(localStorage.getItem("brewline-cart")) || {}; }
  catch (e) { return {}; }
}
function saveCart() {
  try { localStorage.setItem("brewline-cart", JSON.stringify(cart)); } catch (e) {}
}

/* ---------- product grid ---------- */
function renderProducts() {
  const q = $("search").value.trim().toLowerCase();
  let list = products.filter(p =>
    (filter === "all" || p.cat === filter) &&
    (p.name + " " + p.note).toLowerCase().includes(q)
  );
  const sort = $("sort").value;
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);

  $("grid").innerHTML = list.map(p => `
    <article class="product">
      <div class="art" style="background:${p.bg}">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
        ${icon(p.cat, p.fg)}
      </div>
      <h3>${p.name}</h3>
      <p class="note">${p.note}</p>
      <div class="buy">
        <span class="price">${money(p.price)}</span>
        <button class="add" data-id="${p.id}">Add to cart</button>
      </div>
    </article>`).join("");
  $("empty").hidden = list.length > 0;
}

function renderHero() {
  const p = products[0];
  $("heroCard").innerHTML = `
    ${icon(p.cat, p.fg)}
    <div class="hc-name">${p.name}</div>
    <div class="hc-note">${p.note}</div>
    <div class="hc-row"><span class="price">${money(p.price)}</span>
    <button class="add" data-id="${p.id}">Add to cart</button></div>`;
}

/* ---------- cart ---------- */
function cartItems() {
  return Object.keys(cart).map(id => ({ p: products.find(x => x.id == id), qty: cart[id] })).filter(i => i.p);
}
function subtotal() { return cartItems().reduce((s, i) => s + i.p.price * i.qty, 0); }

function addToCart(id) {
  cart[id] = (cart[id] || 0) + 1;
  saveCart(); renderCart();
  const p = products.find(x => x.id == id);
  toast(p.name + " added");
}
function changeQty(id, d) {
  cart[id] += d;
  if (cart[id] <= 0) delete cart[id];
  saveCart(); renderCart();
}

function renderCart() {
  const items = cartItems();
  const count = items.reduce((s, i) => s + i.qty, 0);
  $("cartCount").textContent = count;

  const sub = subtotal();
  const left = FREE_SHIPPING - sub;
  const pct = Math.min(100, (sub / FREE_SHIPPING) * 100);
  $("shipBar").innerHTML = (left > 0 && sub > 0
      ? `Add <b>${money(left)}</b> more for free shipping`
      : sub > 0 ? "You've got free shipping" : "Free shipping above " + money(FREE_SHIPPING)) +
    `<div class="track"><div class="fill ${left <= 0 && sub > 0 ? "done" : ""}" style="width:${pct}%"></div></div>`;

  if (!items.length) {
    $("drawerTitle").textContent = "Your cart";
    $("drawerBody").innerHTML = `<p class="msg">Your cart is empty. The Ethiopia Guji is a good place to start.</p>`;
    $("drawerFoot").innerHTML = `<button class="btn" disabled>Checkout</button>`;
    return;
  }

  $("drawerTitle").textContent = "Your cart";
  $("drawerBody").innerHTML = items.map(({ p, qty }) => `
    <div class="line-item">
      <div class="thumb" style="background:${p.bg}">${icon(p.cat, p.fg)}</div>
      <div>
        <div class="nm">${p.name}</div>
        <div class="qty">
          <button data-dec="${p.id}" aria-label="One less">−</button>
          <span>${qty}</span>
          <button data-inc="${p.id}" aria-label="One more">+</button>
          <button class="rm" data-rm="${p.id}">Remove</button>
        </div>
      </div>
      <div class="price">${money(p.price * qty)}</div>
    </div>`).join("");

  const ship = sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE;
  $("drawerFoot").innerHTML = `
    <div class="sum"><span>Subtotal</span><span>${money(sub)}</span></div>
    <div class="sum"><span>Shipping</span><span>${ship ? money(ship) : "Free"}</span></div>
    <div class="sum total"><span>Total</span><span>${money(sub + ship)}</span></div>
    <button class="btn" id="checkout">Checkout</button>`;
}

function showCheckout() {
  const sub = subtotal();
  const total = sub + (sub >= FREE_SHIPPING ? 0 : SHIPPING_FEE);
  $("drawerTitle").textContent = "Delivery details";
  $("drawerBody").innerHTML = `
    <button class="back" id="back">&larr; Back to cart</button>
    <form id="form">
      <label>Full name <input name="name" required minlength="2" placeholder=" "></label>
      <label>Email <input name="email" type="email" required placeholder=" "></label>
      <label>Phone <input name="phone" type="tel" required pattern="[0-9]{10}" title="10 digit number" placeholder=" "></label>
      <label>Address <input name="addr" required minlength="8" placeholder=" "></label>
      <label>Pincode <input name="pin" required pattern="[0-9]{6}" title="6 digit pincode" placeholder=" "></label>
    </form>`;
  $("drawerFoot").innerHTML = `<div class="sum total"><span>To pay</span><span>${money(total)}</span></div>
    <button class="btn" id="place">Place order</button>`;
}

function placeOrder() {
  const form = $("form");
  if (!form.reportValidity()) return;
  const name = form.name.value.split(" ")[0];
  const orderNo = "BL" + Math.floor(100000 + Math.random() * 900000);
  cart = {}; saveCart();
  $("drawerTitle").textContent = "Order placed";
  $("drawerBody").innerHTML = `<p class="msg"><b>Thanks, ${name}.</b><br>Order ${orderNo} is confirmed.<br>We'll roast it on the next batch day.</p>`;
  $("drawerFoot").innerHTML = `<button class="btn" id="done">Keep shopping</button>`;
  $("cartCount").textContent = 0;
}

/* ---------- drawer + toast ---------- */
function openCart() {
  $("drawer").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
  $("overlay").hidden = false;
  renderCart();
  $("closeCart").focus();
}
function closeCart() {
  $("drawer").classList.remove("open");
  $("drawer").setAttribute("aria-hidden", "true");
  $("overlay").hidden = true;
}
let toastTimer;
function toast(text) {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------- events ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  if (t.dataset.id && t.classList.contains("add")) addToCart(t.dataset.id);
  if (t.dataset.inc) changeQty(t.dataset.inc, 1);
  if (t.dataset.dec) changeQty(t.dataset.dec, -1);
  if (t.dataset.rm) { delete cart[t.dataset.rm]; saveCart(); renderCart(); }
  if (t.id === "checkout") showCheckout();
  if (t.id === "back") renderCart();
  if (t.id === "place") placeOrder();
  if (t.id === "done") closeCart();
  if (t.classList.contains("chip")) {
    filter = t.dataset.cat;
    document.querySelectorAll(".chip").forEach(c => c.classList.toggle("active", c === t));
    renderProducts();
  }
});
$("openCart").addEventListener("click", openCart);
$("closeCart").addEventListener("click", closeCart);
$("overlay").addEventListener("click", closeCart);
document.addEventListener("keydown", e => { if (e.key === "Escape") closeCart(); });
$("search").addEventListener("input", renderProducts);
$("sort").addEventListener("change", renderProducts);

renderHero();
renderProducts();
renderCart();
