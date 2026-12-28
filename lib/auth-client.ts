import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

const base = (process.env.NEXT_PUBLIC_AUTH_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export const authClient = createAuthClient({
  baseURL: base,
  plugins: [jwtClient()],
  fetchOptions: { credentials: "include" },
});

export const { useSession, signIn, signUp, signOut } = authClient;
