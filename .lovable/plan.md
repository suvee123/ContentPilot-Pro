# ContentPilot Pro — Refactor Plan

Reintroduce auth simulation, landing page, and profile/settings while fixing the sidebar toggle and checklist interactivity. All data stays in localStorage.

## 1. Data model & storage (`src/lib/types.ts`, `src/lib/storage.ts`)
- Add `User` (id, fullName, email, passwordHash, avatar, bio, website, createdAt).
- Extend `BlogPost` with `userId`.
- Extend `ContentSection` checklist item shape stays.
- Storage keys: `cp.users`, `cp.session`, `cp.posts`, `cp.theme`, `cp.sidebar`, `cp.seeded.demo`, `cp.checklist.<postId>` for persisted preview-check state.
- Helper to filter posts by current userId.

## 2. Auth (`src/lib/auth.tsx`)
- New `AuthProvider` with `user`, `login`, `register`, `logout`, `updateProfile`.
- Password stored hashed via simple base64+salt (frontend only, clearly simulated).
- Seed demo account `demo@contentpilot.app` / `demo12345` on first load.
- Session persisted in localStorage; restored on mount.

## 3. Routes
- `/` → new public **Landing** page with header (logo, Login, Register, theme toggle), hero, feature cards, footer. If logged in, also show "Go to Dashboard".
- `/login`, `/register` → public auth pages with validation + toasts.
- `/_authenticated/*` layout: redirects to `/login` if no session. Houses:
  - `dashboard`, `posts/*`, `drafts`, `published`, `profile`, `settings`.
- Update `routeTree.gen.ts` accordingly.

## 4. Sidebar fix (`src/components/AppSidebar.tsx`, `_authenticated.tsx`)
- Use shadcn `SidebarProvider` properly with `collapsible="icon"` on desktop, `offcanvas` for mobile via `useIsMobile`.
- Place `SidebarTrigger` in TopBar — not inside Sidebar — so it's always clickable.
- Persist open/closed via `storage.setSidebar` using `SidebarProvider`'s `open`/`onOpenChange` props.
- Ensure `w-[var(--sidebar-width)]` syntax (Tailwind 4 fix).
- Mobile drawer auto-closes on nav click via `setOpenMobile(false)`.

## 5. TopBar
- Sidebar toggle, search input (filters posts list via query param/state), New Post button, ThemeToggle, Profile dropdown (Profile / Settings / Logout).

## 6. Dashboard
- Stat cards: Total / Drafts / Published / Categories.
- Recent posts list (last 5 by updatedAt).
- Empty state with CTA when no posts.
- "Create New Post" button.

## 7. Profile page
- Form: full name, bio, website (URL validation), avatar upload (JPG/PNG/WEBP, ≤2MB), remove avatar.
- Read-only email.
- Save → toast.

## 8. Settings page
- Theme (Light/Dark/System).
- Export posts as JSON download.
- Reset my posts (confirm dialog) — only current user's posts.
- Storage info note.

## 9. Checklist fix (`src/components/BlogDetail.tsx`)
- Replace static markup with shadcn `<Checkbox id=... />` + `<label htmlFor=...>`.
- Persist checked map in `localStorage` per post id.
- Ensure no overlay blocks pointer events; remove any `pointer-events-none` wrappers.

## 10. Sample data
- Only seed 3–5 demo posts when the demo account logs in for the first time AND `cp.seeded.demo` not set. Mark seeded; deletions are not restored.
- Realistic topics, cover images (use `https://images.unsplash.com/...` URLs), mixed draft/published, all section types, checklists, references.

## 11. Misc
- Toasts via sonner for all auth/CRUD/profile/settings actions.
- BlogForm: ensure `userId` set on create from session.
- Posts context filters by `user.id`.
- Polished landing styling consistent with existing design tokens; no emojis.

## Out of scope
- No backend, no real hashing, no password reset, no roles.

## Files
- New: `src/lib/auth.tsx`, `src/routes/index.tsx` (landing rewrite), `src/routes/login.tsx`, `src/routes/register.tsx`, `src/routes/_authenticated.profile.tsx`, `src/routes/_authenticated.settings.tsx`, `src/components/Landing/*`, `src/components/ProfileMenu.tsx`.
- Edited: `types.ts`, `storage.ts`, `posts.tsx`, `sample-data.ts`, `AppSidebar.tsx`, `TopBar.tsx`, `_authenticated.tsx`, `_authenticated.dashboard.tsx`, `BlogDetail.tsx`, `BlogForm.tsx`, `__root.tsx`, `routeTree.gen.ts`.
