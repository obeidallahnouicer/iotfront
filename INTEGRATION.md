Integration notes — sentinel-hub (React admin)

This file documents how the React admin dashboard communicates with the Node backend and how to configure encryption for compatibility.

Environment variables (Vite)

- VITE_API_URL: base URL of the backend API (e.g. http://localhost:3000)
- VITE_ENCRYPTION_KEY: AES-256 key in hex (must match backend ENCRYPTION_KEY)
- VITE_ENCRYPTION_IV: AES IV in hex (must match backend ENCRYPTION_IV)

Notes on encryption

- The React project includes `src/services/crypto.ts` which exposes `encryptToHex` and `decryptFromHex` functions using AES-CBC and hex encoding compatible with the Node backend.
- By default the `src/services/api.ts` sends JSON payloads to the backend endpoints which the backend will encrypt and forward to the mobile device. If you want the client to encrypt outbound payloads in the browser before sending, use the exported helpers in `src/services/crypto.ts`.

Running locally

1. Set Vite env variables (prefix with VITE_):

VITE_API_URL=http://localhost:3000
VITE_ENCRYPTION_KEY=<64 hex chars>
VITE_ENCRYPTION_IV=<32 hex chars>

2. Install and run the React app (example):

cd sentinel-hub
npm install
npm run dev

Security note

- Using static IVs from env is not recommended in production. This repo follows the requirement to read IV from env for compatibility/testing — please move to per-message random IVs + authenticated modes (AES-GCM) in production.
