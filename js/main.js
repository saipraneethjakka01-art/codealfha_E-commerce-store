/* ================================================================
   NEXUS GAMING — API Configuration
   Auto-detects local dev vs production
   ================================================================ */

// ── Smart API URL detection ──────────────────────────────────────
// Uses localhost when running locally, production URL when on Netlify
const API_BASE_URL = (() => {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    return 'http://localhost:5000/api';   // Local development
  }
  return 'https://nexus-gaming-api.railway.app/api'; // Production
})();

/* ================================================================
   NEXUS GAMING — Main JavaScript
   ================================================================ */

// ── Cart State ───────────────────────────────────────────────────
const Cart = {
  items: JSON.parse(localStorage.getItem('nexus_cart') || '[]'),

  save() {
    localStorage.setItem('nexus_cart', JSON.stringify(this.items));
    this.updateBadge();
  },

  add(product) {
    const existing = this.items.find(i => i.id === product.id);
    if (existing) {
      existing.qty++;
    } else {
      this.items.push({ ...product, qty: 1 });
    }
    this.save();
    Toast.show(`${product.name} added to cart!`, 'success');
  },

  remove(id) {
    this.items = this.items.filter(i => i.id !== id);
    this.save();
  },

  total() {
    return this.items.reduce((sum, i) => sum + (i.price * i.qty), 0);
  },

  count() {
    return this.items.reduce((sum, i) => sum + i.qty, 0);
  },

  updateBadge() {
    const count = this.count();
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }
};

// ── Wishlist State ───────────────────────────────────────────────
const Wishlist = {
  items: JSON.parse(localStorage.getItem('nexus_wishlist') || '[]'),

  toggle(id, name) {
    const idx = this.items.indexOf(id);
    if (idx > -1) {
      this.items.splice(idx, 1);
      Toast.show('Removed from wishlist', 'info');
    } else {
      this.items.push(id);
      Toast.show(`${name} saved to wishlist!`, 'info');
    }
    localStorage.setItem('nexus_wishlist', JSON.stringify(this.items));
    return this.items.includes(id);
  },

  has(id) { return this.items.includes(id); }
};

// ── Toast Notifications ──────────────────────────────────────────
const Toast = {
  container: null,

  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },

  show(message, type = 'info') {
    if (!this.container) this.init();
    const icons = { success: '✓', error: '✕', info: 'ℹ' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span>${icons[type]}</span>${message}`;
    this.container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, 3200);
  }
};

// ── Navbar ───────────────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });

  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      mobileMenu.classList.toggle('hidden');
    });
  }

  Cart.updateBadge();
}

// ── Countdown Timer ──────────────────────────────────────────────
function initCountdown(targetDate) {
  const update = () => {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance <= 0) {
      document.querySelectorAll('.countdown-num').forEach(el => el.textContent = '00');
      return;
    }

    const hours   = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60))       / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60))             / 1000);

    const hEl = document.getElementById('cd-hours');
    const mEl = document.getElementById('cd-minutes');
    const sEl = document.getElementById('cd-seconds');

    if (hEl) hEl.textContent = String(hours).padStart(2,'0');
    if (mEl) mEl.textContent = String(minutes).padStart(2,'0');
    if (sEl) sEl.textContent = String(seconds).padStart(2,'0');
  };

  update();
  return setInterval(update, 1000);
}

// ── Scroll Reveal ────────────────────────────────────────────────
function initScrollReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  els.forEach(el => observer.observe(el));
}

// ── Product Card Builder ─────────────────────────────────────────
function buildProductCard(p) {
  const effectivePrice = p.discountPrice || p.price;
  const hasDiscount = p.discountPrice && p.discountPrice < p.price;
  const discPct = hasDiscount ? Math.round(((p.price - p.discountPrice) / p.price) * 100) : 0;
  const inWish = Wishlist.has(p.id);

  return `
    <div class="product-card reveal" data-id="${p.id}">
      <div class="product-card-img">
        <img src="${p.image}" alt="${p.name}" loading="lazy"
             onerror="this.src='https://images.unsplash.com/photo-1542751371-adc38448a05e?w=400&q=80'">
        ${p.badge ? `<span class="product-badge badge-${p.badge.toLowerCase()}">${p.badge}</span>` : ''}
        <button class="product-wish-btn ${inWish ? 'active' : ''}"
                onclick="toggleWish(event, '${p.id}', '${p.name.replace(/'/g,"\\'")}' )"
                title="Add to Wishlist">♡</button>
        <div class="product-quick-view" onclick="window.location.href='pages/products.html?id=${p.id}'">
          ⚡ Quick View
        </div>
      </div>
      <div class="product-card-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars">${'★'.repeat(Math.round(p.rating || 0))}${'☆'.repeat(5 - Math.round(p.rating || 0))}</span>
          <span style="font-size:11px;color:var(--text3)">(${p.reviews || 0})</span>
        </div>
        <div class="product-price">
          <span class="price-now">₹${effectivePrice.toLocaleString('en-IN')}</span>
          ${hasDiscount ? `<span class="price-was">₹${p.price.toLocaleString('en-IN')}</span>
          <span class="price-save">${discPct}% OFF</span>` : ''}
        </div>
      </div>
      <div class="product-card-footer">
        <button class="btn btn-outline btn-sm" onclick="addToCart('${p.id}')">🛒 Add</button>
        <button class="btn btn-primary btn-sm" onclick="window.location.href='pages/products.html?id=${p.id}'">View →</button>
      </div>
    </div>`;
}

function toggleWish(e, id, name) {
  e.stopPropagation();
  const added = Wishlist.toggle(id, name);
  const btn = e.currentTarget;
  btn.classList.toggle('active', added);
  btn.textContent = added ? '♥' : '♡';
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (product) {
    Cart.add({
      id: product.id,
      name: product.name,
      price: product.discountPrice || product.price,
      image: product.image
    });
  }
}

// ── Product Data ─────────────────────────────────────────────────
const PRODUCTS = [
  // Gaming PCs & Laptops
  { id:'p1', name:'ASUS ROG Strix G16 Gaming Laptop', category:'Laptops', price:189999, discountPrice:169999, rating:4.9, reviews:1243, badge:'HOT', image:'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=500&q=80', featured:true },
  { id:'p2', name:'Alienware m18 R2 Gaming Laptop', category:'Laptops', price:249999, discountPrice:229999, rating:4.8, reviews:876, badge:'NEW', image:'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=500&q=80', featured:true },
  { id:'p3', name:'Custom RGB Gaming PC — RTX 4090', category:'Desktops', price:399999, discountPrice:359999, rating:5.0, reviews:432, badge:'HOT', image:'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=500&q=80', featured:true },
  { id:'p4', name:'MSI Raider GE78 HX 4K', category:'Laptops', price:279999, discountPrice:249999, rating:4.7, reviews:654, badge:'SALE', image:'https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=500&q=80', featured:true },

  // Monitors
  { id:'p5', name:'ASUS ROG Swift 360Hz OLED Monitor', category:'Monitors', price:89999, discountPrice:79999, rating:4.9, reviews:2134, badge:'HOT', image:'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500&q=80', featured:true },
  { id:'p6', name:'Samsung Odyssey Neo G9 49" Curved', category:'Monitors', price:129999, discountPrice:109999, rating:4.8, reviews:987, badge:'NEW', image:'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?w=500&q=80', featured:false },
  { id:'p7', name:'LG UltraGear 27" QHD 165Hz', category:'Monitors', price:34999, discountPrice:29999, rating:4.7, reviews:3421, badge:'SALE', image:'https://images.unsplash.com/photo-1547119957-637f8679db1e?w=500&q=80', featured:false },

  // Peripherals
  { id:'p8', name:'Razer BlackWidow V4 Pro RGB Keyboard', category:'Keyboards', price:19999, discountPrice:16999, rating:4.8, reviews:4567, badge:'HOT', image:'https://images.unsplash.com/photo-1595044426077-d36d9236d54a?w=500&q=80', featured:true },
  { id:'p9', name:'Logitech G Pro X Superlight 2', category:'Mice', price:12999, discountPrice:10999, rating:5.0, reviews:8923, badge:'HOT', image:'https://images.unsplash.com/photo-1527814050087-3793815479db?w=500&q=80', featured:true },
  { id:'p10', name:'SteelSeries Arctis Nova Pro Wireless', category:'Headsets', price:24999, discountPrice:21999, rating:4.9, reviews:2341, badge:'NEW', image:'https://images.unsplash.com/photo-1545127398-14699f92334b?w=500&q=80', featured:false },
  { id:'p11', name:'HyperX Cloud Alpha S Headset', category:'Headsets', price:8999, discountPrice:7499, rating:4.7, reviews:5678, badge:'SALE', image:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80', featured:false },
  { id:'p12', name:'Corsair K100 RGB Optical Keyboard', category:'Keyboards', price:17999, discountPrice:14999, rating:4.8, reviews:1876, badge:'SALE', image:'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80', featured:false },

  // Controllers & Accessories
  { id:'p13', name:'Xbox Elite Controller Series 2', category:'Controllers', price:14999, discountPrice:12999, rating:4.8, reviews:6789, badge:'HOT', image:'https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?w=500&q=80', featured:false },
  { id:'p14', name:'PS5 DualSense Edge Controller', category:'Controllers', price:13999, discountPrice:11999, rating:4.7, reviews:4321, badge:'NEW', image:'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=500&q=80', featured:false },
  { id:'p15', name:'Elgato Stream Deck MK.2', category:'Accessories', price:12999, discountPrice:10999, rating:4.9, reviews:3456, badge:'HOT', image:'https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=500&q=80', featured:false },
  { id:'p16', name:'NZXT Kraken Z73 RGB AIO Cooler', category:'PC Parts', price:22999, discountPrice:18999, rating:4.8, reviews:2345, badge:'SALE', image:'https://images.unsplash.com/photo-1618520390547-37a7e0f64d91?w=500&q=80', featured:false },
];

// ── Render Featured Products ──────────────────────────────────────
function renderFeatured() {
  const container = document.getElementById('featuredGrid');
  if (!container) return;
  const featured = PRODUCTS.filter(p => p.featured).slice(0, 8);
  container.innerHTML = featured.map(buildProductCard).join('');
  initScrollReveal();
}

// ── Render New Arrivals ───────────────────────────────────────────
function renderNewArrivals() {
  const container = document.getElementById('newArrivalsGrid');
  if (!container) return;
  const newItems = PRODUCTS.filter(p => p.badge === 'NEW').slice(0, 4);
  container.innerHTML = newItems.map(buildProductCard).join('');
  initScrollReveal();
}

// ── Search ────────────────────────────────────────────────────────
function initSearch() {
  const input = document.getElementById('navSearch');
  if (!input) return;
  input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && input.value.trim()) {
      window.location.href = `pages/products.html?q=${encodeURIComponent(input.value.trim())}`;
    }
  });
}

// ── Reveal Animation CSS ──────────────────────────────────────────
const revealStyles = document.createElement('style');
revealStyles.textContent = `
  .reveal {
    opacity:0;
    transform:translateY(24px);
    transition:opacity 0.6s var(--ease), transform 0.6s var(--ease);
  }
  .reveal.revealed {
    opacity:1;
    transform:translateY(0);
  }
  .reveal:nth-child(2) { transition-delay:0.08s; }
  .reveal:nth-child(3) { transition-delay:0.16s; }
  .reveal:nth-child(4) { transition-delay:0.24s; }
  .reveal:nth-child(5) { transition-delay:0.12s; }
  .reveal:nth-child(6) { transition-delay:0.2s; }
  .reveal:nth-child(7) { transition-delay:0.28s; }
  .reveal:nth-child(8) { transition-delay:0.36s; }
`;
document.head.appendChild(revealStyles);

// ── Init ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  Toast.init();
  initNavbar();
  initSearch();
  renderFeatured();
  renderNewArrivals();
  initScrollReveal();

  // Countdown — 24 hours from now
  const target = new Date().getTime() + (24 * 60 * 60 * 1000);
  initCountdown(target);

  // Mark active nav link
  const path = window.location.pathname;
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (path.includes(href) && href !== '/') {
      link.classList.add('active');
    }
  });
});
