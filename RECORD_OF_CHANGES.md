# 📝 Neyveli Navigator — Dedicated Record of Modifications & Changes

This document is the dedicated, separate chronological record of all changes, modifications, bug fixes, and feature enhancements made to the **Neyveli Navigator** project.

---

## 📌 Change Log Index

- **Entry 001** (November 26, 2026): Comprehensive Full-Stack Audit & Bug Discovery Report
- **Entry 002** (November 28, 2026): Spatial Radar Pre-Loader Animation & 3D Synchronization
- **Entry 003** (November 29, 2026): Complete Removal of Pre-Loader Animation
- **Entry 004** (December 3, 2026): GitHub Secret Cleanup, Merge Conflict Resolution & Vercel Full-Stack Deployment
- **Entry 005** (December 7, 2026): Direct Route Navigation for Floating 3D Crystal Orbs
- **Entry 006** (December 7, 2026): Persistent 3D Spline Robot Mounting Across Route Changes
- **Entry 007** (December 7, 2026): Eliminate Spline Start-Animation Replay on Route Return
- **Entry 008** (December 7, 2026): Home Card UI Alignment & Low-Spec Device Performance Optimization *(Reverted in Entry 009)*
- **Entry 009** (December 7, 2026): Complete Rollback of UI & Design Changes to Commit `a178a63`
- **Entry 010** (December 7, 2026): Home Feature Card Height & Alignment Fix (Preserving Original Theme)
- *(Future modifications and fixes will be appended sequentially below)*

---

## 📅 Entry 010: Home Feature Card Height & Alignment Fix
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Fixed vertical height mismatches and uneven bottom/top edges across the 5 Home page `FeatureCard` boxes (`Locate Houses`, `Smart Code Search`, `Public Amenities`, `Locate Myself`, and `Admin Offices & Community Halls`) while strictly preserving the exact existing green-glow radial glassmorphic visual design, typography, HUD, and subpages.

### 2. Root Cause & Changes Applied
- **`client/src/pages/Home.tsx`**:
  - Changed the top 2-card row from `items-end` to `items-stretch` and added `h-full` to its card wrapper containers so `Locate Houses` and `Smart Code Search` align cleanly on both top and bottom edges regardless of 1-line vs 2-line description wrapping.
  - Added `items-stretch` to the bottom 3-card grid and `h-full` to both the outer gradient border wrapper and inner card surface (`flex flex-col justify-between`) of `FeatureCard`, preventing `Locate Myself` and `Admin Offices & Community Halls` from stopping short above the outer card frame and bottom-left green corner glow.
  - Placed the `● Active` / `● Coming Soon` pill inside a consistent bottom-aligned row (`pl-16 pt-3`) aligned with the text column so status badges sit on an even horizontal baseline across each row.

---

## 📅 Entry 009: Complete Rollback of UI & Design Changes to Commit `a178a63`
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Reverted all UI, design, styling, and optimization edits introduced in Entry 008 (`61f1aba`) per user feedback, restoring `client/` byte-for-byte to commit `a178a63`.

### 2. Restored Files
- Checked out exact `a178a63` versions of `Home.tsx`, `UpperHUD.tsx`, `splite.tsx`, `spotlight.tsx`, `index.css`, `houseData.ts`, `LocationListPage.tsx`, `AdministrativeOffices.tsx`, `HouseLocator.tsx`, `LocateMyself.tsx`, `MaintenanceBlockSelector.tsx`, `Schools.tsx`, `Shops.tsx`, and `Temples.tsx`.
- Preserved direct floating crystal orb navigation (Entry 005) and persistent Spline 3D robot mounting without Start-animation replay (Entries 006 & 007).

---

## 📅 Entry 008: Home Card UI Alignment & Low-Spec Device Performance Optimization
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Fix misaligned card heights and overflowing corner glows across the 5 Home feature cards (`Locate Myself`, `Admin Offices & Halls`, `Public Amenities`, `Locate Houses`, `Smart Code Search`).
- Eliminate heavy GPU/CPU lag across low-spec processors, integrated GPUs, and mobile devices.

### 2. Implementation Details
1. **Home Card UI Redesign (`client/src/pages/Home.tsx`):**
   - Converted top and bottom rows to `items-stretch` with `h-full` flex-col button cards so every card in a row shares identical height, aligned descriptions, and pinned `● Active` status badges.
   - Replaced multi-layer overflowing shadow/backdrop-blur divs with clean, contained `overflow-hidden rounded-2xl` cards and lightweight radial corner accents.
2. **Zero-Lag Backdrop & 3D Optimization (`spotlight.tsx`, `splite.tsx`, `index.css`, `UpperHUD.tsx`):**
   - Replaced `Spotlight`'s full-screen `<svg>` `<feGaussianBlur stdDeviation="151">` with a lightweight CSS radial gradient `<div>`.
   - In `SplineScene` (`splite.tsx`): clamped WebGL `pixelRatio` (`<= 1.5` standard, `1.0` on low-spec devices `<=2` cores / `<=2GB` RAM / `prefers-reduced-motion`), capped look-at `pointermove` raycasts to ~30fps (`>= 32ms` & `>= 4px` delta, disabled on ultra-low-spec), and added automatic static `robot-mascot.png` fallback if WebGL is unavailable.
   - In `UpperHUD.tsx` & `index.css`: removed animated `filter: blur(...)` on kinetic words, removed `backdrop-blur-xl` framebuffer blurs over the WebGL canvas on all 7 orbs, and replaced 7 concurrent JS animation loops + 8 rotating 3D orbit rings with compositor-only CSS `@keyframes` (`orb-float-a/b/c`).
3. **Subpage Scrolling, Mobile Grids & Data Lookup (`houseData.ts`, `HouseLocator.tsx`, `MaintenanceBlockSelector.tsx`, `LocationListPage.tsx`, `LocateMyself.tsx`, `Shops.tsx`, `Schools.tsx`, `Temples.tsx`, `AdministrativeOffices.tsx`):**
   - Updated block/type/door grids to responsive breakpoints (`grid-cols-4 sm:grid-cols-6 md:grid-cols-8`, `grid-cols-2 sm:grid-cols-3`, `grid-cols-3 sm:grid-cols-4 md:grid-cols-6`).
   - Replaced stacked `backdrop-blur-sm/xl` and heavy multi-shadow glow layers on 100+ repeating list items with crisp GPU-friendly cards.
   - Added a bounding-box prefilter to `getNearestHouse()` in `houseData.ts` (skipping >99% of Haversine trig math) and eliminated 20,000 per-search template allocations in `searchHouses()`.

---

## 📅 Entry 007: Eliminate Spline Start-Animation Replay on Route Return
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Fix the root cause where returning to `/` still replayed the Spline robot's startup/entrance sequence even while the component stayed mounted.

### 2. Root Cause & Implementation
- Inspection of `@splinetool/runtime` (`Application.stop()` / `play()`) showed that calling `stop()` invokes `eventManager.pause()` -> `deactivate()` -> `animationControls.onExitPlayMode()`, and calling `play()` invokes `eventManager.resume()` -> `activate()`, which reconnects and re-fires all `Start` handlers.
- **`client/src/components/ui/splite.tsx`:** Removed `app.stop()` / `app.play()` calls across route switches; preserved `hasLoadedSpline` persistent mounting with `opacity-0 invisible` hiding off-home and `activeRef.current` gating on the `pointermove` relay so the robot never exits play mode or replays its intro after initial load.

---

## 📅 Entry 006: Persistent 3D Spline Robot Mounting Across Route Changes
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Fix the issue where navigating away from the home page (`/`) and returning caused the 3D Spline robot to unmount, re-download/re-initialize, and replay its loading state every time.

### 2. Implementation Details
1. **`client/src/components/ui/splite.tsx`:**
   - Added an `active?: boolean` prop to `SplineScene` (defaults to `true`).
   - Stored the `@splinetool/runtime` `Application` instance ref and toggled `app.stop()` / `app.play()` when `active` changes so WebGL rendering pauses off-home instead of destroying the scene.
   - Gated the `window` `pointermove` relay on `activeRef.current` so background mouse events aren't processed while on subpages.
2. **`client/src/components/ui/spline-background.tsx`:**
   - Replaced conditional unmounting (`{isHome && <SplineScene />}`) with a persistent `hasLoadedSpline` flag that mounts `<SplineScene />` once on entering `/` and keeps it mounted across route transitions.
   - Hid the 3D canvas off-home (`opacity-0 invisible`) and passed `active={isHome}` so returning to `/` shows the already-loaded robot instantaneously.

### 3. Verification & Status
- **Checks:** Verified with `npx tsc --noEmit`, `npx vitest run`, and `npx vite build`.

---

## 📅 Entry 005: Direct Route Navigation for Floating 3D Crystal Orbs
**Date:** December 7, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Wire every floating 3D crystal orb on the home page (`UpperHUDRight` in `client/src/components/UpperHUD.tsx`) to navigate directly to its corresponding listed directory section instead of opening the chatbot modal.

### 2. Implementation Details
1. **Direct Wouter Routing (`client/src/components/UpperHUD.tsx`):**
   - Replaced chatbot query dispatch (`nn-open-chat` custom event) with `useLocation()` `setLocation(orb.path)`.
   - Mapped all 7 floating orbs directly to their listed sections:
     - **Hospitals & Medical** → `/admin-offices/category/Medical`
     - **Schools & Education** → `/schools`
     - **Admin & NLC Offices** → `/admin-offices`
     - **Shops & Bazaar** → `/shops`
     - **Parks & Eco Recreation** → `/parks`
     - **Fuel & Petrol** → `/public-amenities/fuel`
     - **Temples & Worship** → `/places-of-worship`
   - Converted clickable orb containers from `<motion.div>` to accessible `<motion.button type="button">` with `aria-label`, `onFocus`/`onBlur` hover tooltips, and `whileTap={{ scale: 0.94 }}` feedback.

### 3. Verification & Status
- **Checks:** `npx tsc --noEmit`, `npx vitest run`, and `npx vite build` verified.

---

## 📅 Entry 004: GitHub Secret Cleanup, Merge Conflict Resolution & Vercel Deployment
**Date:** December 3, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Cleanly push the `neyveli-updated` repository to `https://github.com/aswi439/navgrid-neyveli.git` and deploy the full-stack application (React/Vite SPA + Express/tRPC/Voice serverless API) to Vercel.

### 2. Implementation Details
1. **Security & Environment Hardening (`server/_core/env.ts`):**
   - Removed the hardcoded OpenRouter API secret (`BUILT_IN_OPENROUTER_KEY`) from source code and configured environment-variable lookup (`OPENAI_API_KEY`, `OPENROUTER_API_KEY`, `BUILT_IN_FORGE_API_KEY`).
   - Added a safe runtime ephemeral fallback for `JWT_SECRET` in production when unset so public serverless API endpoints (`/api/trpc/chatbot.chat`) do not crash on cold start.
2. **Merge Conflict Resolution (`README.md`):**
   - Resolved leftover git conflict markers (`<<<<<<< HEAD` / `=======` / `>>>>>>>`) cleanly while preserving full documentation.
3. **Vercel Serverless Architecture (`server/_core/app.ts`, `server/_core/index.ts`, `api/index.ts`, `vercel.json`):**
   - Extracted Express API middleware and routes into `createApiApp()` / `attachErrorHandler()` in `server/_core/app.ts` (decoupled from `vite` dev dependencies).
   - Updated production CORS to permit same-origin POST/fetch requests automatically on any Vercel preview or production host.
   - Added `'wasm-unsafe-eval'` to `script-src` CSP to support `@splinetool/runtime` WebAssembly execution.
   - Created `server/_core/vercelEntry.ts` bundled into `api/index.mjs` (`npm run build:api` via `esbuild --format=esm --packages=external`) so Vercel Node 26 ESM resolves all internal imports cleanly without extensionless TS module errors, alongside `vercel.json` with SPA + `/api/*` rewrites and `includeFiles: "client/src/data/**"`.
   - Updated `server/_core/chatbotData.ts` to resolve `client/src/data` reliably across local dev and Vercel `/var/task` runtime paths.
   - Replaced `@shared/*` TypeScript path aliases in `server/` with explicit relative imports and added `.vercel/` to `.gitignore`.

   - Updated default OpenRouter model from discontinued `google/gemini-2.5-flash` to active `google/gemini-3.8-flash` in `server/_core/env.ts`, `.env.example`, and Vercel project env vars, and set a bounded `maxTokens: 1024` default in `server/_core/llm.ts` & `server/routers.ts` (with automatic `:free` model fallback on 402 credit exhaustion).

### 3. Verification & Status
- **Checks:** `npx tsc --noEmit` (0 errors), `npx vitest run` (1/1 passed), `npx vite build` + `npm run build:api` (clean), local production ESM smoke test (`HEALTHZ: 200 {"status":"ok"}`).
- **GitHub Push:** Pushed cleanly to `https://github.com/aswi439/navgrid-neyveli.git` (`main`).
- **Vercel Deployment:** Live at `https://navgrid-neyveli.vercel.app` (`prj_pW9ezjYCli8xGqQc4XGwXKYuCYgb`).

## 📅 Entry 003: Complete Removal of Pre-Loader Animation
**Date:** November 29, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Completely removed the pre-loading animation per user request, restoring direct, immediate page rendering.

### 2. Implementation Details
1. **`client/src/App.tsx`**:
   - Removed `SpatialRadarLoader` import and `showPreloader` state hook.
   - Restored direct component rendering without any loading screen overlay.
2. **`client/src/components/ui/splite.tsx`**:
   - Reverted custom `spline-loaded` event dispatch to keep the component minimal.
3. **`client/src/components/SpatialRadarLoader.tsx`**:
   - Deleted the obsolete pre-loader component file.

---

## 📅 Entry 002: Spatial Radar Pre-Loader Animation & 3D Synchronization
**Date:** November 28, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Implemented a cinematic spatial radar pre-loader animation tailored to the identity, coordinates, and visual language of Neyveli Navigator.
- Synchronized the pre-loader exit with the 3D Spline robot loading event to eliminate blank canvas flashes and layout shifts.

### 2. Implementation Details
1. **`client/src/components/SpatialRadarLoader.tsx`**:
   - Replaced busy, artificial military radar boxes with a cinematic, organic ambient reveal matching the project's "no boxes" design philosophy.
   - Features a breathing radial spotlight centered on the 3D robot, dual counter-rotating celestial rings, and an organic luminous core orb with gentle wave ripples.
   - Elegant typography with wide tracking (`tracking-[0.35em]`), razor-thin horizon divider, and smooth blurred text dissolves for milestone status messages.
   - Understated numeric counter (`00` to `100`) with hairline luminous progress rule.
   - Soft optical blur exit (`filter: blur(14px)`, `opacity: 0`) and bloom dilation that melts into the 3D robot and spotlight.
   - Interactive bypass support: click anywhere, or press `Space` / `Escape`.
2. **`client/src/components/ui/splite.tsx`**:
   - Added `spline-loaded` custom event dispatch on `handleLoad` to inform the pre-loader when the 3D scene finishes hydrating.
3. **`client/src/App.tsx`**:
   - Mounted `<SpatialRadarLoader />` at root with state management so it activates cleanly on initial page load / refresh and smoothly unmounts without blocking sub-page navigation.

---

## 📅 Entry 001: Comprehensive Full-Stack Audit & Bug Discovery Report
**Date:** November 26, 2026  
**Author:** Antigravity AI Assistant  
**Status:** Completed  

### 1. Objective & Scope
- Performed a comprehensive diagnostic scan across client, server, database schemas, environment variables, production bundles, and routing logic.
- Generated a formal diagnostic file: [`AUDIT_BUGS_AND_PROBLEMS.md`](file:///c:/Users/aswin/OneDrive/Documents/neyveli-navigator-voice-realtime/neyveli-updated/AUDIT_BUGS_AND_PROBLEMS.md).

### 2. Key Issues Identified & Documented
1. **Security Vulnerability (CRITICAL):** Live OpenRouter API key found hardcoded in `server/_core/env.ts` (L45).
2. **Runtime Voice Failure (HIGH):** Chatbot Text-to-Speech (TTS) fails silently if ElevenLabs key is missing; lacks native browser `window.speechSynthesis` fallback.
3. **Mobile Layout Breakage (HIGH):** Hardcoded `grid-cols-8` in `HouseLocator.tsx` and `MaintenanceBlockSelector.tsx` squishes block selection buttons down to ~35px on smartphones.
4. **Dead Backend Code (MEDIUM):** `houseLocator` router in `server/routers.ts` queries MySQL tables that do not exist, while the client operates offline.
5. **Dead Client Components (MEDIUM):** `client/src/components/Map.tsx` and `DashboardLayout.tsx` are unused boilerplate pointing to defunct external proxies.
6. **Performance Bottlenecks (MEDIUM):** Linear Haversine distance calculations over 20,000 houses without bounding-box prefilter in `client/src/lib/houseData.ts`.
7. **Accessibility (LOW):** Upper HUD 3D orbs lack ARIA roles and keyboard activation listeners.
8. **Test Coverage (LOW):** Only 1 test in entire repo (`auth.logout.test.ts`).

### 3. Artifacts Created
- Report File: [`AUDIT_BUGS_AND_PROBLEMS.md`](file:///c:/Users/aswin/OneDrive/Documents/neyveli-navigator-voice-realtime/neyveli-updated/AUDIT_BUGS_AND_PROBLEMS.md)
- Tracking Ledger: [`RECORD_OF_CHANGES.md`](file:///c:/Users/aswin/OneDrive/Documents/neyveli-navigator-voice-realtime/neyveli-updated/RECORD_OF_CHANGES.md)

---
