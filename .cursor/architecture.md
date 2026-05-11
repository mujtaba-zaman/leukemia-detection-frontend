# Architecture

## Folder Structure

- `src/main.tsx`: React root creation and `StrictMode`.
- `src/App.tsx`: top-level providers and route rendering.
- `src/routes`: route map and route guards.
- `src/context`: auth and theme providers/context definitions.
- `src/hooks`: typed accessors for context values.
- `src/layouts`: persistent page shells for auth, user, and admin areas.
- `src/pages`: route-level screens.
- `src/components`: reusable UI pieces.
- `src/services`: Firebase setup and side-effectful service functions.
- `src/utils`: validation, coercion, prediction, PDF, chart, and display helpers.
- `src/constants`: runtime constants for leukemia class labels.
- `types`: shared TypeScript declaration files.
- `public`: static assets used by the app, including the LDS logo.
- `firestore.rules`, `storage.rules`, `firebase.json`: Firebase configuration and access rules.

## Data Flow

### App Boot

1. `index.html` loads `/src/main.tsx`.
2. `src/main.tsx` renders `App`.
3. `App` applies `ThemeProvider`, `BrowserRouter`, `AuthProvider`, and `AppRoutes`.
4. `AuthProvider` listens to Firebase Auth and loads `users/{uid}` into `profile`.
5. `AppRoutes` redirects based on `user`, `profile.role`, and route guard state.

### Registration And Login

1. `Register` calls `register` from `useAuth`.
2. `AuthContext.register` creates the Firebase Auth user, updates display name, writes `users/{uid}`, and writes an `activity/reg_{uid}` document.
3. `Login` calls `login`, then routes admins to `/admin` and other users to the saved `from` path or `/dashboard`.

### Upload And Analysis

1. `Upload` collects a PNG/JPG file and patient form state.
2. `validatePatientForm` returns a `PatientInfo` object or field errors.
3. `uploadAndAnalyze` calls `uploadImageFile`.
4. `uploadImageFile` uses `VITE_IMAGE_UPLOAD_API_URL` if configured, otherwise returns a demo image URL.
5. `uploadAndAnalyze` calls `detectCancer(imageUrl, file)`.
6. `detectCancer` calls `VITE_PREDICTION_API_URL` if configured and normalizes several API response shapes; otherwise it creates mock predictions and a client-side heatmap.
7. `uploadAndAnalyze` writes an `uploads` document, writes an `activity` document, and returns the new upload id.
8. `Upload` navigates to `/result/{id}`.

### Result Detail And PDF

1. `ResultDetail` reads `uploads/{id}`.
2. It parses `raw.result` with `coerceDetectionResult` and `raw.patient` with `coercePatientInfo`.
3. It allows access only for the owner or an admin profile.
4. It renders patient fields, original image, Grad-CAM heatmap, summary, and probability chart.
5. `generateReportPdf` fetches embeddable images, builds an A4 PDF, and saves it client-side.

### Admin Data

- `AdminDashboard` reads recent uploads for trend and distribution charts.
- `Reports` reads recent uploads for a cross-user table.
- `Activity` reads recent activity documents.
- `Users` reads `users` and updates `users/{uid}.role`.

## Service And Module Relationships

- `firebase.ts` is the shared Firebase module. Other services import `auth`, `db`, `storage`, or `isFirebaseConfigured` from it.
- `uploadService.ts` depends on `uploadImageApi.ts`, `detectCancer.ts`, and Firestore.
- `detectCancer.ts` depends on leukemia constants and `gradCamHeatmap.ts`.
- `ResultDetail.tsx` depends on Firestore, coercion utilities, chart theme utilities, and PDF generation.
- `About.tsx` depends on `aboutTeamApi.ts` for team photo subscription/upload/removal.
- Admin pages depend on direct Firestore queries or `userService.ts`.

## Firebase Model

- `users/{uid}`: user profile and role.
- `uploads/{uploadId}`: uploaded image URL, patient info, model result, owner metadata, timestamp.
- `activity/{activityId}`: registration and image upload events.
- `about/team`: team photo URL map.
- Storage paths in rules: `uploads/{userId}/**` and `team-photos/{userId}/**`.
