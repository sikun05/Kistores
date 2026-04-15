# 🛒 Kistores — One Store for Your Happiness

A production-ready quick-commerce frontend for a local Indian kiryana/general store, built with React + TypeScript + Vite.

---

## ✨ Features

- **Product Catalog** — grid with category filter pills, search, add-to-cart + quantity stepper, floating cart button
- **Product Detail** — full info, related products from same category
- **Checkout** — delivery/pickup toggle, customer form with validation, live total calculation
- **OTP Verification** — 6-digit input with auto-focus, resend with 30s cooldown
- **Order Tracking** — visual status timeline, payment button, shipping info, confetti on payment
- **Cart Drawer** — glassmorphism slide-in drawer with Zustand + localStorage persistence
- **Hindi/English** — full i18n toggle with custom translations object
- **Mock Data Fallback** — runs fully without a backend for development/demo

---

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env and set VITE_API_URL=http://your-api-url

# Start dev server
npm run dev

# Build for production
npm run build
```

---

## 🏗️ Architecture

```
src/
├── api/
│   ├── client.ts          # All API calls (catalog, order, OTP, tracking)
│   └── mockData.ts        # 18 products, fallback when API unavailable
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx      # Fixed nav with cart icon + language toggle
│   │   └── CartDrawer.tsx  # Slide-in cart drawer
│   └── ui/
│       ├── ProductCard.tsx        # Product grid card
│       ├── QuantityStepper.tsx    # +/− quantity control
│       ├── FloatingCartButton.tsx # Sticky bottom CTA
│       ├── SkeletonCard.tsx       # Loading skeleton
│       ├── Spinner.tsx            # Loading spinner
│       └── Toast.tsx              # Temporary notification
├── hooks/
│   ├── useT.ts            # Translation hook
│   ├── useCatalog.ts      # Fetch product list
│   ├── useProduct.ts      # Fetch single product + related
│   └── useTrackOrder.ts   # Track order by ref
├── i18n/
│   └── translations.ts    # EN + HI translation objects
├── pages/
│   ├── Home.tsx           # Catalog with search + filter
│   ├── ProductDetail.tsx  # Product detail + related
│   ├── Checkout.tsx       # Order form + summary
│   ├── OtpVerify.tsx      # 6-digit OTP verification
│   └── OrderTracking.tsx  # Status timeline + payment
├── store/
│   ├── cartStore.ts       # Zustand cart (localStorage persisted)
│   └── uiStore.ts         # Language + cart open state
├── styles/
│   └── globals.css        # Full design system (tokens, components)
├── types/
│   └── index.ts           # All TypeScript types
└── utils/
    ├── confetti.ts        # canvas-confetti payment burst
    └── format.ts          # Price formatter, greeting, constants
```

---

## 🎨 Design System

| Token | Value |
|---|---|
| Background | `#0D0D1A` |
| Surface | `#13132A` |
| Accent (Purple) | `#7C6FE9` |
| Success (Green) | `#34D399` |
| Display font | Baloo 2 |
| Body font | Noto Sans |

---

## 🔌 API Contract

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/catalog` | All products |
| `GET` | `/api/catalog/:id` | Product + related |
| `POST` | `/api/order` | Place order → `{ orderId, orderRef }` |
| `POST` | `/api/order/verify` | Verify OTP `{ orderRef, otp }` |
| `POST` | `/api/order/resend-otp` | Resend OTP `{ orderRef }` |
| `GET` | `/api/track/:orderRef` | Order status |
| `POST` | `/api/order/pay` | Trigger payment `{ orderRef }` |

---

## 📦 Stack

- **React 18** + **TypeScript**
- **Vite 5** (fast HMR, tree-shaking)
- **React Router v6** (lazy-loaded routes)
- **Zustand** (cart + UI state, localStorage persist)
- **canvas-confetti** (payment success celebration)
- **CSS Modules** (scoped per component)
- **Google Fonts** — Baloo 2 + Noto Sans (Devanagari support)

---

## 📱 Responsive Breakpoints

| Breakpoint | Product Grid |
|---|---|
| Mobile (< 480px) | 2 columns |
| Tablet (768px+) | 3 columns |
| Desktop (1024px+) | 4 columns |

---

*Built with ❤️ for local Indian kirana stores*
