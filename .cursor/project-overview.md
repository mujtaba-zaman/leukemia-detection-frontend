# Project Overview

## What This Project Does

`folesia-ai` is a React + Vite single-page app for a Leukemia Detection System. Signed-in users can upload blood-smear images, enter patient details, run an AI-assisted leukemia classification flow, save results to Firebase Firestore, review result history, view Grad-CAM-style heatmaps, and export PDF reports. Admin users can view platform analytics, reports, activity, and manage user roles.

The app supports real backend integrations through environment variables, but also contains demo fallbacks:

- Image upload falls back to `VITE_DEMO_IMAGE_URL` or a fixed Unsplash image when `VITE_IMAGE_UPLOAD_API_URL` is missing.
- Prediction falls back to mock class probabilities and a browser-generated heatmap when `VITE_PREDICTION_API_URL` is missing or unavailable.

## Main Architecture

- Entry: `index.html` -> `src/main.tsx` -> `src/App.tsx`.
- Providers: `ThemeProvider` wraps `BrowserRouter`, which wraps `AuthProvider`, which renders `AppRoutes`.
- Routing: `src/routes/AppRoutes.tsx` separates public auth pages, protected user pages, and admin-only pages.
- UI shell: `src/layouts/AuthLayout.tsx`, `src/layouts/UserLayout.tsx`, and `src/layouts/AdminLayout.tsx`.
- State contexts: auth and theme contexts live under `src/context`, with hooks in `src/hooks`.
- Firebase: `src/services/firebase.ts` exports `auth`, `db`, `storage`, and `isFirebaseConfigured`.
- Business flows: upload, prediction, patient validation, result coercion, and PDF generation live in `src/services` and `src/utils`.
- Shared type declarations live in `types/*.d.ts`.

## Key Modules

- `src/context/AuthContext.tsx`: Firebase Auth session, Firestore user profile loading, register/login/logout/profile update.
- `src/context/ThemeContext.tsx`: dark/light theme persistence and DOM theme application.
- `src/services/uploadService.ts`: upload image URL, detect cancer, write `uploads`, write `activity`.
- `src/services/uploadImageApi.ts`: optional image upload API integration and demo image fallback.
- `src/utils/detectCancer.ts`: prediction API integration, response normalization, mock prediction fallback.
- `src/utils/gradCamHeatmap.ts`: browser-generated fallback heatmap.
- `src/utils/patientForm.ts`: patient form defaults, validation, completeness check.
- `src/utils/coerceDetectionResult.ts`: Firestore result parsing for detail views.
- `src/utils/coercePatientInfo.ts`: Firestore patient parsing for detail views.
- `src/utils/generateReportPdf.ts`: client-side PDF report export.
- `src/pages/user/Upload.tsx`: main user analysis workflow UI.
- `src/pages/user/ResultDetail.tsx`: result access check, visualization, summary, and PDF trigger.
- `src/pages/admin/*`: admin analytics, reports, activity, and role management.
- `firestore.rules` and `storage.rules`: real data access enforcement.
