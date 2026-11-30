const items = [
  { name: 'Audit SEO Website', category: 'SEO', price: 750000, unit: 'sekali bayar', icon: '⌕', desc: 'Pemeriksaan struktur, kecepatan, kata kunci, dan peluang optimasi website.' },
  { name: 'SEO On-Page Bulanan', category: 'SEO', price: 2500000, unit: '/bulan', icon: '↗', desc: 'Riset kata kunci dan optimasi konten serta teknis secara berkala.' },
  { name: 'Google Ads Manajemen', category: 'Iklan', price: 1800000, unit: '/bulan', icon: '◉', desc: 'Pengelolaan kampanye Search, Shopping, dan Display dengan evaluasi rutin.' },
  { name: 'Meta Ads Facebook & Instagram', category: 'Iklan', price: 1500000, unit: '/bulan', icon: '◎', desc: 'Kampanye awareness dan konversi, termasuk pengujian audiens dan materi iklan.' },
  { name: 'Social Media Management', category: 'Media Sosial', price: 2200000, unit: '/bulan', icon: '◇', desc: 'Kalender konten, penjadwalan, dan pengelolaan media sosial bisnis Anda.' },
  { name: 'Desain Feed dan Story', category: 'Konten', price: 450000, unit: '10 desain', icon: '▧', desc: 'Desain konten visual yang konsisten dengan karakter brand Anda.' },
  { name: 'Landing Page', category: 'Website', price: 3000000, unit: 'sekali bayar', icon: '▣', desc: 'Halaman web yang dirancang untuk menjelaskan penawaran dan mendorong aksi.' },
  { name: 'Setup GA4 dan Pixel', category: 'Analitik', price: 900000, unit: 'sekali bayar', icon: '⌁', desc: 'Pemasangan pengukuran agar performa kampanye dan konversi mudah dipahami.' }
];

const categories = ['Semua', ...new Set(items.map(item => item.category))];
let activeCategory = 'Semua';
const cart = {};
const filters = document.getElementById('filters');
const products = document.getElementById('products');
const money = amount => 'Rp ' + amount.toLocaleString('id-ID');

function drawFilters() {
  filters.innerHTML = categories.map(category => `
    <button class="filter ${category === activeCategory ? 'active' : ''}" type="button"
      data-category="${category}" aria-pressed="${category === activeCategory}">${category}</button>
  `).join('');
}

function drawProducts() {
  const query = document.getElementById('search').value.trim().toLowerCase();
  const found = items.filter(item =>
    (activeCategory === 'Semua' || item.category === activeCategory) &&
    `${item.name} ${item.category} ${item.desc}`.toLowerCase().includes(query)
  );

  products.innerHTML = found.map(item => `
    <article class="product">
      <span class="product-icon" aria-hidden="true">${item.icon}</span>
      <div class="product-content">
        <div class="product-category">${item.category}</div>
        <h3>${item.name}</h3>
        <p>${item.desc}</p>
      </div>
      <div class="product-bottom">
        <div class="product-price">${money(item.price)}<small>${item.unit}</small></div>
        <button class="add-button" type="button" data-add="${item.name}">Tambah <span aria-hidden="true">+</span></button>
      </div>
    </article>
  `).join('');
  document.getElementById('empty').hidden = found.length > 0;
}

function drawCart() {
  const entries = Object.entries(cart).filter(([, quantity]) => quantity > 0);
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const total = entries.reduce((sum, [name, quantity]) =>
    sum + items.find(item => item.name === name).price * quantity, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartTotal').textContent = money(total);
  document.getElementById('cartItems').innerHTML = entries.length
    ? entries.map(([name, quantity]) => {
      const item = items.find(product => product.name === name);
      return `<div class="cart-row"><span>${name} × ${quantity}</span><strong>${money(item.price * quantity)}</strong><button class="close" type="button" data-remove="${name}" aria-label="Hapus ${name}">×</button></div>`;
    }).join('')
    : '<p class="cart-empty">Keranjang Anda masih kosong.</p>';
  document.getElementById('checkout').href = 'https://wa.me/6283178940557?text=' + encodeURIComponent(
    'Halo Rexs Project, saya ingin memesan: ' +
    entries.map(([name, quantity]) => `${name} (${quantity}x)`).join(', ') +
    ' — Total ' + money(total)
  );
}

function toggleCart(open) {
  const drawer = document.getElementById('drawer');
  drawer.classList.toggle('open', open);
  document.getElementById('shade').classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  document.body.style.overflow = open ? 'hidden' : '';
  if (open) document.getElementById('closeCart').focus();
}

filters.addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  drawFilters();
  drawProducts();
});

products.addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (!button) return;
  cart[button.dataset.add] = (cart[button.dataset.add] || 0) + 1;
  drawCart();
  button.innerHTML = 'Ditambahkan ✓';
  setTimeout(() => {
    if (button.isConnected) button.innerHTML = 'Tambah <span aria-hidden="true">+</span>';
  }, 1100);
});

document.getElementById('search').addEventListener('input', drawProducts);
document.getElementById('cartItems').addEventListener('click', event => {
  const button = event.target.closest('[data-remove]');
  if (!button) return;
  delete cart[button.dataset.remove];
  drawCart();
});
document.getElementById('openCart').addEventListener('click', () => toggleCart(true));
document.getElementById('closeCart').addEventListener('click', () => toggleCart(false));
document.getElementById('shade').addEventListener('click', () => toggleCart(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') toggleCart(false);
});

const menuButton = document.getElementById('menuButton');
const navlinks = document.getElementById('navlinks');
menuButton.addEventListener('click', () => {
  const open = navlinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
});
navlinks.addEventListener('click', event => {
  if (!event.target.closest('a')) return;
  navlinks.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Buka menu');
});

document.getElementById('year').textContent = new Date().getFullYear();
drawFilters();
drawProducts();
drawCart();
