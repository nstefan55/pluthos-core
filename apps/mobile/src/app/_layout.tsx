// SPDX-License-Identifier: AGPL-3.0-only
import "../global.css";

import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from "@expo-google-fonts/inter";
import { JetBrainsMono_400Regular } from "@expo-google-fonts/jetbrains-mono";
import { Manrope_700Bold, Manrope_800ExtraBold } from "@expo-google-fonts/manrope";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/app-shell";
import { useSession } from "@/lib/auth-client";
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
  const { data: session, isPending } = useSession();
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

  if (!ready) return null;

  const signedIn = Boolean(session?.user);
  return (
    <SyncProvider userId={session?.user.id ?? null}>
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
