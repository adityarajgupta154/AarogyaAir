# Firebase Setup & Console Configuration Guide

AarogyaAir 2.1 integrates Firebase Authentication, Cloud Firestore, Security Rules, Storage Rules, and optional Firebase Cloud Messaging (FCM) using the **Firebase Modular SDK**.

## 1. Project Metadata
Configured in `.env` (see `.env.example`):
- **Project ID:** `aarogyaair-8e41a`
- **Auth Domain:** `aarogyaair-8e41a.firebaseapp.com`
- **Storage Bucket:** `aarogyaair-8e41a.firebasestorage.app`
- **Messaging Sender ID:** `855851436874`
- **Web App ID:** `1:855851436874:web:8287948806cdd0cd0f4fb3`

> **Security Rule:** Never hardcode `VITE_FIREBASE_API_KEY` or place Firebase Admin service-account credentials in frontend source code or Git commits.

## 2. Firebase Console Checklist

1. **Authentication -> Sign-in method**
   - Enable **Email/Password**.
   - *(Optional)* Enable **Google** only if you set `VITE_FIREBASE_ENABLE_GOOGLE=true` in `.env`.
   - Under **Settings -> Authorized domains**, ensure `localhost` and your production domain are listed.

2. **Cloud Firestore**
   - Create a Firestore database in Native mode (`asia-south1` recommended for Indian users).
   - Deploy `firestore.rules`:
     ```bash
     firebase deploy --only firestore:rules
     ```
   - Verify deny-by-default isolation:
     - `users/{uid}/**` is readable/writable strictly by `request.auth.uid == uid`.
     - `institutions/{institutionId}/**` checks verified membership and prevents ordinary members from elevating roles.

3. **Firebase Storage (Optional Notice Attachments / User Exports)**
   - Enable Storage and deploy `storage.rules`:
     ```bash
     firebase deploy --only storage
     ```
   - Enforces file-size limits (`<= 1 MB` user exports, `<= 2 MB` institutional notices) and safe MIME types. Medical prescriptions are out of scope and rejected.

4. **Firebase Cloud Messaging (Optional Push Alerts)**
   - In **Project Settings -> Cloud Messaging -> Web configuration**, generate a Web Push certificate key pair.
   - Add the public key to `.env` as `VITE_FIREBASE_VAPID_KEY=...`.
   - Push dispatch must run on a trusted server or Cloud Function after checking user quiet hours and deduplication keys — never send broadcast notifications directly from browser clients.

5. **App Check (Recommended for Production)**
   - Enable **App Check** with **reCAPTCHA v3** for the web app in Firebase Console to protect Firestore and Auth quotas from automated abuse.

## 3. Running Without Firebase Keys (CI & Local Demo Mode)
If `VITE_FIREBASE_API_KEY` is blank in `.env`, `isFirebaseConfigured()` safely returns `false`:
- The Public Landing Page (`/`) and Guest Demo Workspace remain usable.
- Auth forms clearly state that Firebase API configuration is not present rather than faking authentication.
- Express backend routes still enforce strict per-session/user isolation and validate Firebase Bearer ID tokens whenever presented.
