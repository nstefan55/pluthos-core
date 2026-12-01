// SPDX-License-Identifier: AGPL-3.0-only
import "../global.css";

// One import per weight: the package index pulls in every weight, which the web export then ships
// (and the service worker would have to precache).
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Inter_600SemiBold } from "@expo-google-fonts/inter/600SemiBold";
import { Inter_700Bold } from "@expo-google-fonts/inter/700Bold";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono/400Regular";
import { Manrope_700Bold } from "@expo-google-fonts/manrope/700Bold";
import { Manrope_800ExtraBold } from "@expo-google-fonts/manrope/800ExtraBold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSession } from "@/lib/auth-client";
import { forgetSession, lastSessionUserId, rememberSession } from "@/lib/last-session";
import { SyncProvider } from "@/lib/sync/sync-provider";

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Manrope_700Bold,
    Manrope_800ExtraBold,
    JetBrainsMono_400Regular,
  });
  const { data: session, isPending, error } = useSession();
  // BetterAuth sets isPending again on every session refetch while signed out (after a sign-in
  // that still needs a two-factor code, or when the window regains focus). Only the first load
  // may hide the app: returning null later unmounts the navigator and drops the user back on
  // the sign-in screen with their input gone.
  const [loaded, setLoaded] = useState(false);
  if (!loaded && fontsLoaded && !isPending) setLoaded(true);
  const ready = fontsLoaded && (loaded || !isPending);

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  useEffect(() => {
    if (isPending) return;
    if (session) rememberSession(session.user.id, session.session.expiresAt);
    else if (!error) forgetSession();
  }, [session, error, isPending]);

  if (!ready) return null;

  // When the API can't be reached (offline, or a server error) the session is unknown, not gone:
  // the installed web app stays signed in as the last user on this device. Treating it as signed
  // out would show the sign-in screen offline and clear the device's unsent changes.
  const signedOut = !session && !error && !isPending;
  const userId = session?.user.id ?? (error ? lastSessionUserId() : null);
  const signedIn = Boolean(userId);
  return (
    <SyncProvider userId={userId} signedOut={signedOut}>
    <AppShell signedIn={signedIn}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="quick-add" options={{ presentation: "formSheet" }} />
          <Stack.Screen name="settings" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </AppShell>
    </SyncProvider>
  );
}
