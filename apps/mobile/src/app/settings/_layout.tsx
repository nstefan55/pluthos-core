// SPDX-License-Identifier: AGPL-3.0-only
import { Stack } from "expo-router";

/** Profile and security screens, pushed from the More tab. */
export default function SettingsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
