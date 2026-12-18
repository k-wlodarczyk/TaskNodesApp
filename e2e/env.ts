export const API_PORT = 3100;
export const WEB_PORT = 5174;

export const API_URL = `http://localhost:${API_PORT}`;
export const WEB_URL = `http://localhost:${WEB_PORT}`;

export const MONGO_URI =
  process.env.E2E_MONGO_URI ?? "mongodb://127.0.0.1:27018/tasknodes_e2e";

// Must match USER_ID in frontend/src/api.ts
export const USER_ID = "64b000000000000000000001";
