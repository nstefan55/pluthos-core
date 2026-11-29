// SPDX-License-Identifier: AGPL-3.0-only
import { router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

const MIN_PASSWORD = 12;

/** Change the password; every other device is signed out (F-SEC-02). */
export default function PasswordScreen() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const hint = next.length > 0 && next.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : undefined;

  async function submit() {
    setLoading(true);
    setError("");
    const { error: failure } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true,
    });
    setLoading(false);
    if (failure) setError(authErrorMessage(failure));
    else setDone(true);
  }

  if (done) {
    return (
      <Screen title="Change password" back={{ label: "Security", fallback: "/settings/security" }}>
        <Text role="status" className="font-sans text-[0.9375rem] text-body">
          Your password is changed, and every other device is signed out.
        </Text>
        <Button label="Back to Security" onPress={() => router.dismissTo("/settings/security")} />
      </Screen>
    );
  }

  return (
    <Screen title="Change password" back={{ label: "Security", fallback: "/settings/security" }}>
      <Text className="font-sans text-[0.9375rem] text-body">
        Changing your password signs you out on every other device.
      </Text>
      <TextField
        label="Current password"
        value={current}
        onChangeText={setCurrent}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        error={error || undefined}
      />
      <TextField
        label="New password"
        value={next}
        onChangeText={setNext}
        secureTextEntry
        autoComplete="new-password"
        textContentType="newPassword"
        error={hint}
      />
      <Button
        label="Change password"
        onPress={submit}
        loading={loading}
        disabled={current.length === 0 || next.length < MIN_PASSWORD}
      />
    </Screen>
  );
}
