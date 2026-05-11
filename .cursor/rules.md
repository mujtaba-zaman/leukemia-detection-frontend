# Project Rules

## Rules For New Code

- Follow the existing React + TypeScript function component style.
- Keep route-level screens in `src/pages`, reusable UI in `src/components`, side-effectful integrations in `src/services`, and pure helpers in `src/utils`.
- Use existing UI primitives (`GlassCard`, `Button`, `LoadingScreen`, `ThemeToggle`, `Logo`) before adding new presentation patterns.
- Use `--ld-*` CSS variables and Tailwind arbitrary values for colors, borders, shadows, and theme-aware styling.
- For charts, use `getChartTheme(theme)` instead of hard-coded chart colors.
- Keep shared data shapes in `types/*.d.ts`; keep runtime constants in `src/constants` or `src/utils`.
- For context, keep the context object separate from the provider component and expose access through a hook in `src/hooks`.
- Keep Firebase writes behind service/context functions unless the existing module already owns that write flow.
- Treat Firestore documents as untrusted on read. Coerce or validate data before rendering details.
- Preserve Firebase security assumptions: client route guards are UX only; `firestore.rules` and `storage.rules` are the enforcement layer.

## Patterns That Must Be Followed

- Auth/profile flow:
  - Firebase Auth user is not the full app profile.
  - Load role/name/email from `users/{uid}` through `AuthContext`.
  - New sign-ups are created as `role: 'user'`.
- Upload flow:
  - Validate patient form with `validatePatientForm`.
  - Use `uploadAndAnalyze` for the full image upload, prediction, and Firestore persistence flow.
  - Navigate result consumers to `/result/{id}` after upload creation.
- Optional Firestore fields:
  - `PatientInfo.doctorName` and `PatientInfo.symptomsNotes` are optional.
  - `db` is initialized with `ignoreUndefinedProperties: true`; do not remove that setting without replacing optional-field writes.
- Result display:
  - Use `coerceDetectionResult` and `coercePatientInfo` when reading persisted upload detail data.
  - Check owner/admin access before showing a result document.
- Team photo editing:
  - Keep `TEAM_PROFILE_EMAILS` in `src/services/aboutTeamApi.ts` aligned with the email allowlist in `firestore.rules`.

## Anti-Patterns To Avoid

- Do not hard-code new colors directly into components when an existing `--ld-*` token fits.
- Do not bypass `AuthContext` for auth/profile state in UI code.
- Do not assume `profile.role === 'admin'` is security; Firebase rules must permit the operation.
- Do not write new Firestore documents with ad hoc shapes that are not reflected in `types` or existing coercion/read logic.
- Do not treat mock prediction output or the hard-coded dashboard accuracy as real clinical metrics.
- Do not silently change the demo fallback behavior in `uploadImageApi.ts` or `detectCancer.ts` without updating user-facing copy.
- Do not update one side of duplicated team editor allowlists without the other.
- Do not add broad abstractions where current code uses small page-local state and service functions.
