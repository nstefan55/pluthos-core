// SPDX-License-Identifier: AGPL-3.0-only
import { expoClient } from "@better-auth/expo/client";
import { twoFactorClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import * as SecureStore from "expo-secure-store";
import { API_URL } from "./config";

/**
 * BetterAuth client. On iOS and Android the session cookie lives in the
 * keychain / keystore through expo-secure-store; on the web it is an HTTP-only
 * cookie set by the API.
 */
export const authClient = createAuthClient({
  baseURL: API_URL,
  basePath: "/api/auth",
  plugins: [
    expoClient({ scheme: "pluthos", storagePrefix: "pluthos", storage: SecureStore }),
    twoFactorClient(),
  ],
});

export const { useSession, signIn, signUp, signOut } = authClient;
