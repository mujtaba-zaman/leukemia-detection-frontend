# Context Index

## Key Entry Points

- `index.html`: HTML shell, font preload, app root, Vite module script.
- `src/main.tsx`: React root and `StrictMode`.
- `src/App.tsx`: provider composition.
- `src/routes/AppRoutes.tsx`: full route map and default redirects.

## Core App Infrastructure

- `src/services/firebase.ts`: Firebase config, `isFirebaseConfigured`, Auth, Firestore, Storage.
- `src/context/AuthContext.tsx`: auth subscription, profile loading, register/login/logout/profile update.
- `src/context/auth-context.ts`: `AuthContext` object.
- `src/hooks/useAuth.ts`: required auth hook.
- `src/context/ThemeContext.tsx`: theme storage and DOM theme application.
- `src/context/themeContextDef.ts`: theme types and context object.
- `src/hooks/useTheme.ts`: required theme hook.
- `src/index.css`: Tailwind import, dark/light theme tokens, shared component CSS.

## Routing And Layout

- `src/routes/PublicRoute.tsx`: redirects logged-in users away from auth pages.
- `src/routes/ProtectedRoute.tsx`: requires a Firebase user.
- `src/routes/AdminRoute.tsx`: requires admin profile role.
- `src/layouts/AuthLayout.tsx`: auth page shell.
- `src/layouts/UserLayout.tsx`: user sidebar and protected shell.
- `src/layouts/AdminLayout.tsx`: admin sidebar and shell.

## User-Facing Pages

- `src/pages/Login.tsx`: email/password sign-in.
- `src/pages/Register.tsx`: email/password registration.
- `src/pages/About.tsx`: project/team page and team photo management.
- `src/pages/user/Dashboard.tsx`: current-user upload stats.
- `src/pages/user/Upload.tsx`: image + patient form + analysis trigger.
- `src/pages/user/Results.tsx`: current-user result history.
- `src/pages/user/ResultDetail.tsx`: detailed result view, access check, charts, PDF export.
- `src/pages/user/Settings.tsx`: profile name update.

## Admin Pages

- `src/pages/admin/AdminDashboard.tsx`: upload trends and detection distribution.
- `src/pages/admin/Reports.tsx`: recent uploads across users.
- `src/pages/admin/Activity.tsx`: recent registration/upload events.
- `src/pages/admin/Users.tsx`: user list and role update UI.

## Business Logic Locations

- `src/services/uploadService.ts`: upload orchestration and Firestore writes.
- `src/services/uploadImageApi.ts`: image upload API contract and demo image fallback.
- `src/services/userService.ts`: admin user fetch/update operations.
- `src/services/aboutTeamApi.ts`: team photo subscription, upload, delete.
- `src/utils/detectCancer.ts`: prediction API integration, class normalization, mock fallback.
- `src/utils/gradCamHeatmap.ts`: browser heatmap generator.
- `src/utils/generateReportPdf.ts`: PDF report generation.
- `src/utils/patientForm.ts`: patient form state, validation, completeness.
- `src/utils/coerceDetectionResult.ts`: persisted detection result parser.
- `src/utils/coercePatientInfo.ts`: persisted patient parser.
- `src/constants/leukemia.ts`: leukemia class display labels and guards.

## Reusable UI

- `src/components/GlassCard.tsx`: animated themed card container.
- `src/components/Button.tsx`: themed button variants.
- `src/components/Logo.tsx`: LDS logo rendering and size variants.
- `src/components/LoadingScreen.tsx`: loading spinner screen.
- `src/components/SidebarUserMenu.tsx`: sidebar profile/logout menu.
- `src/components/ThemeToggle.tsx`: light/dark toggle.
- `src/components/AuthFormCta.tsx`: animated auth form CTA wrapper.
- `src/components/AuthInputShell.tsx`: animated auth input shell.
- `src/components/PatientInfoForm.tsx`: controlled patient form fields.

## Types And Contracts

- `types/upload.d.ts`: `PatientInfo`, `DetectionResult`, upload row shapes.
- `types/user.d.ts`: `UserProfile`, `UserRole`.
- `types/auth.d.ts`: auth context contract.
- `types/activity.d.ts`: activity event contract.
- `types/routes.d.ts` and `types/router.d.ts`: route guard and auth redirect state.
- `types/components.d.ts` and `types/button.d.ts`: component prop contracts.
- `types/leukemia.d.ts`: supported class codes.
- `types/firebase-modules.d.ts`: Firebase Auth type re-export shim.

## Firebase And Config

- `firestore.rules`: users/uploads/activity/about access rules.
- `storage.rules`: authenticated read/write scoping for upload and team photo paths.
- `firebase.json`: deploy config for Firestore and Storage rules.
- `.env.example`: required Firebase env keys and optional image/prediction API env keys.
- `vite.config.ts`: React + Tailwind plugins and `/api` proxy to `VITE_BACKEND_URL`.
- `eslint.config.js`: flat ESLint config.
- `tsconfig.json`: strict TypeScript configuration.
