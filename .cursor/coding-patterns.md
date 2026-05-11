# Coding Patterns

## Detected Coding Style

- React components are function components with named exports, except `src/App.tsx` which exports a default `App`.
- TypeScript is strict. `tsconfig.json` enables `strict`, `noUnusedLocals`, and `noUnusedParameters`.
- Imports are mostly relative paths, including imports from `types`, even though `@/*` is configured.
- UI animation uses `framer-motion`; files commonly alias motion components locally, for example `const MotionDiv = motion.div`.
- Styling uses Tailwind utility classes plus CSS variables from `src/index.css` (`--ld-*` tokens).
- Reusable UI wrappers include `GlassCard`, `Button`, `LoadingScreen`, `Logo`, `ThemeToggle`, `AuthInputShell`, and `AuthFormCta`.
- Async page data loads commonly use `useEffect`, a `cancelled` boolean, local `loading` state, and local `err`/`error` string state.

## Naming Conventions

- Components and pages use PascalCase: `Dashboard`, `ResultDetail`, `PatientInfoForm`.
- Hooks use `useX`: `useAuth`, `useTheme`.
- Services use lower camelCase function names: `uploadAndAnalyze`, `uploadImageFile`, `fetchAllUsers`.
- Type declarations live in `types/*.d.ts` and use PascalCase interfaces/types: `PatientInfo`, `DetectionResult`, `UserProfile`.
- Theme CSS variables use the `--ld-*` prefix.
- Firestore collections used in code are lowercase plural nouns: `users`, `uploads`, `activity`; the about document is `about/team`.

## File Structure Rules Observed

- App composition starts in `src/App.tsx`.
- Routes live in `src/routes`.
- Layout shells live in `src/layouts`.
- UI primitives and shared view components live in `src/components`.
- Pages live in `src/pages`, with user pages under `src/pages/user` and admin pages under `src/pages/admin`.
- Firebase and external API interactions live in `src/services`.
- Pure utilities, coercers, validation, PDF, chart, and model helpers live in `src/utils`.
- Shared runtime constants live in `src/constants`.
- Shared compile-time declarations live in `types`.

## Reusable Patterns

- Context split pattern:
  - Context object in a non-component file, such as `auth-context.ts` or `themeContextDef.ts`.
  - Provider component in a `.tsx` file.
  - Hook in `src/hooks` that throws if used outside the provider.
- Firestore read parsing pattern:
  - Treat Firestore data as unknown/partial.
  - Use coercion helpers before rendering complex detail views.
  - Preserve optional fields as optional on the read side.
- Theme pattern:
  - Put colors and effects in `src/index.css` as `--ld-*` tokens.
  - Use Tailwind arbitrary values like `bg-[var(--ld-card)]`.
  - Use `getChartTheme(theme)` for Recharts colors.
- Auth route pattern:
  - `PublicRoute` redirects signed-in users.
  - `ProtectedRoute` requires a Firebase user.
  - `AdminRoute` requires `profile.role === 'admin'`.
- Error pattern:
  - Store user-facing errors as strings.
  - Render them with `var(--ld-danger-*)` tokens.
