# ⚡ NEXUS Gaming — Premium RGB Gaming Store

A complete, zero-dependency gaming e-commerce website with animated RGB lighting effects.
Inspired by the echo-furniture.netlify.app layout — rebuilt for gaming products.

---

## 🎮 Pages Included

| Page | File | Description |
|------|------|-------------|
| Home | `index.html` | Hero, split sections, marquee, categories, featured products, deal countdown, new arrivals, testimonials, Instagram grid |
| Products | `pages/products.html` | Full filter sidebar, search, sort, pagination |
| Product Detail | `pages/product-detail.html` | Gallery, specs, reviews, related products |
| Cart | `pages/cart.html` | Quantity control, order summary, promo code |
| Checkout | `pages/checkout.html` | Shipping form, payment method, order placement |
| Orders | `pages/orders.html` | Order history with progress tracker |
| Wishlist | `pages/wishlist.html` | Saved products grid |
| Login | `pages/login.html` | Dual-panel auth with demo account |
| Register | `pages/register.html` | Registration with password strength meter |
| About | `pages/about.html` | Story, team, timeline, values |
| Contact | `pages/contact.html` | Contact form, FAQ accordion, social links |

---

## 🚀 How to Open

**No build step needed. Pure HTML + CSS + JS.**

### Option 1 — Double-click
Open `index.html` in any browser.

### Option 2 — VS Code Live Server (recommended)
1. Open the `nexus-gaming/` folder in VS Code
2. Right-click `index.html` → **Open with Live Server**

### Option 3 — Python
```bash
cd nexus-gaming
python3 -m http.server 3000
# Visit http://localhost:3000
```

### Option 4 — npx
```bash
cd nexus-gaming
npx serve . -l 3000
```

---

## ✨ Features

### Design
- **RGB animated border** on product cards (cycles through cyan → purple → red → green)
- **Animated scan line** scrolling across the screen
- **Glowing text** with `text-shadow` and neon colour effects
- **Radial gradient beams** in hero section for depth
- **Grid overlay** creating a cyberpunk HUD effect
- **Parallax hero** with floating colour orbs
- **Shimmer skeleton** loaders while JS renders

### Sections (matching echo-furniture.netlify.app layout)
- ✅ Announcement bar
- ✅ Sticky navbar with scroll effect
- ✅ Full-height hero with stats
- ✅ Split image + text sections (2 alternating)
- ✅ Scrolling marquee ticker
- ✅ 4-column features/USPs grid
- ✅ 3-column category cards with overlay
- ✅ Featured products grid (8 cards)
- ✅ Deal of the day with live countdown timer
- ✅ New arrivals section
- ✅ 3-column testimonials
- ✅ 5-image Instagram/gallery grid
- ✅ 4-column footer with social links

### Functionality
- 🛒 **Cart** — add, remove, update qty, persisted in `localStorage`
- ♡ **Wishlist** — toggle, persisted in `localStorage`
- 🔍 **Search** — filters products by keyword
- 🎛️ **Filters** — category, price range, rating, badge type
- 📦 **Orders** — place and track orders with status progress bar
- 👤 **Auth** — login / register (demo mode, no backend needed)
- ⏱️ **Countdown timer** — live deal countdown
- 🌙 No dark mode toggle needed — dark by default
- 📱 Fully responsive on mobile, tablet, desktop

---

## 🎨 Colour Palette

| Name | Value | Use |
|------|-------|-----|
| Cyan | `#00f5ff` | Primary accent, links, glow |
| Purple | `#b400ff` | Secondary accent |
| Red | `#ff003c` | Badges, sale, alerts |
| Green | `#00ff88` | Success, in-stock |
| Orange | `#ff6b00` | Hot badges |
| Background | `#080810` | Main dark BG |

---

## 🛠 Tech Stack

- **HTML5** — semantic markup
- **CSS3** — custom properties, keyframe animations, grid, flexbox
- **Vanilla JavaScript** — no frameworks, no dependencies
- **Google Fonts** — Orbitron (display) + Rajdhani (UI) + Inter (body)
- **Unsplash** — placeholder product images

---

## 📁 File Structure

```
nexus-gaming/
├── index.html              ← Homepage
├── css/
│   └── style.css           ← Full design system (RGB animations, layout, components)
├── js/
│   └── main.js             ← Cart, wishlist, products data, toast, navbar
└── pages/
    ├── products.html       ← Shop listing
    ├── product-detail.html ← Single product
    ├── cart.html
    ├── checkout.html
    ├── orders.html
    ├── wishlist.html
    ├── login.html
    ├── register.html
    ├── about.html
    └── contact.html
```

---

## 🎮 Demo Credentials

| Email | Password |
|-------|----------|
| demo@nexusgg.com | nexus123 |

---

*Built for gamers, by gamers. NEXUS Gaming™ 2025*
