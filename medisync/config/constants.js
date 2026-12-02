// Set EXPO_PUBLIC_API_URL in medisync/.env for your development server.
export const API_URL = (process.env.EXPO_PUBLIC_API_URL || "http://localhost:3000").replace(/\/+$/, "");
