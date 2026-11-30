/* Data produk contoh. Ganti nama, nominal, dan harga sesuai toko kamu. */
const PRODUCTS = [
  { id: "ml-86", game: "Mobile Legends", name: "86 Diamond", price: 22000 },
  { id: "ml-172", game: "Mobile Legends", name: "172 Diamond", price: 43000 },
  { id: "ml-257", game: "Mobile Legends", name: "257 Diamond", price: 64000 },
  { id: "ff-70", game: "Free Fire", name: "70 Diamond", price: 14000 },
  { id: "ff-140", game: "Free Fire", name: "140 Diamond", price: 27000 },
  { id: "ff-355", game: "Free Fire", name: "355 Diamond", price: 67000 },
  { id: "pubg-60", game: "PUBG Mobile", name: "60 UC", price: 16000 },
  { id: "pubg-325", game: "PUBG Mobile", name: "325 UC", price: 78000 },
  { id: "pubg-660", game: "PUBG Mobile", name: "660 UC", price: 155000 },
  { id: "gi-60", game: "Genshin Impact", name: "60 Genesis Crystal", price: 16000 },
  { id: "gi-330", game: "Genshin Impact", name: "330 Genesis Crystal", price: 74000 },
  { id: "gi-980", game: "Genshin Impact", name: "980 Genesis Crystal", price: 230000 },
];

const WA_NUMBER = "6283178940557";
const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
const cart = new Map(); // id produk -> jumlah
let activeGame = "Semua";
let query = "";

const $ = (id) => document.getElementById(id);
const els = {
  search: $("search"), filters: $("filters"), products: $("products"), empty: $("empty"),
  openCart: $("openCart"), closeCart: $("closeCart"), cartCount: $("cartCount"),
  drawer: $("drawer"), shade: $("shade"), cartItems: $("cartItems"), cartTotal: $("cartTotal"),
  userId: $("userId"), serverId: $("serverId"), payment: $("payment"), formError: $("formError"),
  checkout: $("checkout"), menuButton: $("menuButton"), navlinks: $("navlinks"), year: $("year"),
};

const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
};

/* Filter game */
function buildFilters() {
  ["Semua", ...new Set(PRODUCTS.map((p) => p.game))].forEach((game) => {
    const chip = el("button", "chip", game);
    chip.type = "button";
    chip.dataset.game = game;
    chip.addEventListener("click", () => {
      activeGame = game;
      syncFilters();
      renderProducts();
    });
    els.filters.appendChild(chip);
  });
  syncFilters();
}

function syncFilters() {
  els.filters.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.game === activeGame));
  });
}

/* Katalog */
function renderProducts() {
  const q = query.trim().toLowerCase();
  const list = PRODUCTS.filter((p) =>
    (activeGame === "Semua" || p.game === activeGame) &&
    (!q || `${p.game} ${p.name}`.toLowerCase().includes(q))
  );

  els.products.replaceChildren();
  list.forEach((p) => {
    const btn = el("button", "button", "Tambah");
    btn.type = "button";
    btn.setAttribute("aria-label", `Tambah ${p.name} ${p.game} ke keranjang`);
    btn.addEventListener("click", () => changeQty(p.id, 1));

    const card = el("article", "product");
    card.append(
      el("span", "product-game", p.game),
      el("h3", "product-name", p.name),
      el("span", "product-price", rupiah.format(p.price)),
      btn
    );
    els.products.appendChild(card);
  });
  els.empty.hidden = list.length > 0;
}

/* Keranjang */
function sumCart() {
  let total = 0;
  cart.forEach((qty, id) => (total += qty * byId[id].price));
  return total;
}

function changeQty(id, delta) {
  const next = (cart.get(id) || 0) + delta;
  if (next <= 0) cart.delete(id);
  else cart.set(id, next);
  renderCart();
}

function renderCart() {
  let count = 0;
  cart.forEach((qty) => (count += qty));
  els.cartCount.textContent = count;
  els.cartItems.replaceChildren();

  if (!cart.size) {
    els.cartItems.appendChild(el("p", "cart-empty", "Keranjang masih kosong. Pilih nominal dulu."));
  }

  cart.forEach((qty, id) => {
    const p = byId[id];

    const minus = el("button", "", "−");
    minus.type = "button";
    minus.setAttribute("aria-label", `Kurangi ${p.name}`);
    minus.addEventListener("click", () => changeQty(id, -1));

    const plus = el("button", "", "+");
    plus.type = "button";
    plus.setAttribute("aria-label", `Tambah ${p.name}`);
    plus.addEventListener("click", () => changeQty(id, 1));

    const info = el("div");
    info.append(el("strong", "", `${p.game} · ${p.name}`), el("small", "", rupiah.format(p.price)));

    const qtyBox = el("div", "qty");
    qtyBox.append(minus, el("span", "", String(qty)), plus);

    const row = el("div", "cart-item");
    row.append(info, qtyBox);
    els.cartItems.appendChild(row);
  });

  els.cartTotal.textContent = rupiah.format(sumCart());
  els.checkout.disabled = cart.size === 0;
}

/* Kirim pesanan ke WhatsApp admin */
function showError(msg) {
  els.formError.textContent = msg;
  els.formError.hidden = !msg;
}

function checkout() {
  const userId = els.userId.value.trim();
  const serverId = els.serverId.value.trim();

  if (!userId) {
    showError("Isi User ID game dulu.");
    els.userId.focus();
    return;
  }

  const lines = ["Halo Admin Rexs Store, saya mau top up:", ""];
  cart.forEach((qty, id) => {
    const p = byId[id];
    lines.push(`- ${p.game} ${p.name} x${qty} (${rupiah.format(p.price * qty)})`);
  });
  lines.push("", `Total: ${rupiah.format(sumCart())}`, `User ID: ${userId}`);
  if (serverId) lines.push(`Server ID: ${serverId}`);
  lines.push(`Pembayaran: ${els.payment.value}`);

  showError("");
  window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
}

/* Drawer keranjang */
function openCart() {
  els.drawer.classList.add("open");
  els.drawer.setAttribute("aria-hidden", "false");
  els.shade.classList.add("open");
  els.closeCart.focus();
}

function closeCart() {
  els.drawer.classList.remove("open");
  els.drawer.setAttribute("aria-hidden", "true");
  els.shade.classList.remove("open");
  els.openCart.focus();
}

/* Banner iklan otomatis */
const slides = [...document.querySelectorAll("[data-slide]")];
const dots = [...document.querySelectorAll(".ad-dots button")];
const ad = document.querySelector(".ad");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let current = 0;
let timer = null;

function showSlide(index) {
  current = index;
  slides.forEach((s, i) => (s.hidden = i !== index));
  dots.forEach((d, i) => d.setAttribute("aria-current", String(i === index)));
}

function startRotation() {
  clearInterval(timer);
  if (!reduceMotion) {
    timer = setInterval(() => showSlide((current + 1) % slides.length), 5000);
  }
}

dots.forEach((dot, i) => dot.addEventListener("click", () => { showSlide(i); startRotation(); }));
ad.addEventListener("mouseenter", () => clearInterval(timer));
ad.addEventListener("mouseleave", startRotation);

/* Menu mobile */
els.menuButton.addEventListener("click", () => {
  const open = els.navlinks.classList.toggle("open");
  els.menuButton.setAttribute("aria-expanded", String(open));
});
els.navlinks.querySelectorAll("a").forEach((link) =>
  link.addEventListener("click", () => {
    els.navlinks.classList.remove("open");
    els.menuButton.setAttribute("aria-expanded", "false");
  })
);

/* Event */
els.search.addEventListener("input", () => {
  query = els.search.value;
  renderProducts();
});
els.openCart.addEventListener("click", openCart);
els.closeCart.addEventListener("click", closeCart);
els.shade.addEventListener("click", closeCart);
els.checkout.addEventListener("click", checkout);
els.userId.addEventListener("input", () => showError(""));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && els.drawer.classList.contains("open")) closeCart();
});

/* Mulai */
els.year.textContent = new Date().getFullYear();
buildFilters();
renderProducts();
renderCart();
showSlide(0);
startRotation();
