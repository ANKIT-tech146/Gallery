# Image Gallery with Lightbox

A production-quality image gallery built for frontend interviews. Fetches photos from Unsplash (or falls back to picsum.photos without a key), displays them in a masonry layout with lazy loading and infinite scroll, and opens a fullscreen lightbox with keyboard navigation.

## Features

- **Masonry grid** — CSS columns-based layout, variable height per image
- **Lazy loading** — native `loading="lazy"` + skeleton placeholders + fade-in on load
- **Infinite scroll** — IntersectionObserver sentinel at bottom of grid
- **Debounced search** — 400ms debounce before firing API request
- **Lightbox** — rendered via `ReactDOM.createPortal`, full-screen overlay
- **Keyboard navigation** — Arrow Left/Right to navigate, Escape to close
- **Preloading** — adjacent images preloaded while lightbox is open
- **Body scroll lock** — overflow hidden on body while lightbox is open
- **Accessible** — ARIA roles, aria-modal, aria-label, focus management, keyboard support
- **Error handling** — retry button on failed fetches
- **Responsive** — works from 320px to 4K screens

## Tech Stack

- React 18 + Vite
- CSS Modules
- Unsplash API (free tier)
- No UI libraries, no state management library

## Setup

```bash
# 1. Install dependencies
npm install

# 2. Set up your API key
cp .env.example .env
# Edit .env and add your Unsplash key from https://unsplash.com/developers
# (Skip this step to use picsum.photos as a free fallback)

# 3. Start development server
npm run dev
```

## Project Structure

```
src/
├── hooks/
│   ├── usePhotos.js          # Data fetching, useReducer state machine
│   └── useDebounce.js        # Generic debounce hook
├── components/
│   ├── SearchBar.jsx/.css    # Debounced search input
│   ├── ImageGrid.jsx/.css    # Masonry grid layout
│   ├── ImageCard.jsx/.css    # Single image with skeleton + fade-in
│   ├── Lightbox.jsx/.css     # Portal modal with keyboard nav
│   └── InfiniteScrollSentinel.jsx  # IntersectionObserver trigger
├── App.jsx/.css              # Root component, owns lightbox state
├── main.jsx                  # React entry point
└── index.css                 # CSS reset and design tokens
```

## Interview talking points

1. **`useReducer` over `useState`** — the fetch state (loading/success/error/hasMore/page) forms a state machine. useReducer makes transitions explicit and testable.
2. **`createPortal`** — lightbox renders into `document.body` to escape z-index stacking contexts from parent elements.
3. **Native lazy loading** — `loading="lazy"` is simpler than IntersectionObserver per-image and handles 95% of cases. IntersectionObserver is reserved for the infinite scroll sentinel (a different concern).
4. **AbortController** — every fetch is cancellable. When query changes mid-request, the previous fetch is aborted to prevent stale data races.
5. **Preloading** — adjacent images are preloaded while the user is viewing, making navigation feel instant.
6. **Keyboard accessibility** — `keydown` listener is attached/removed with useEffect cleanup to avoid memory leaks.
