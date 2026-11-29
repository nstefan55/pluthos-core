// SPDX-License-Identifier: AGPL-3.0-only
import { Link, router } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { authErrorMessage } from "@/lib/auth-errors";
import { signIn } from "@/lib/auth-client";

export default function SignInScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError("");
    const { data, error: failure } = await signIn.email({ email: email.trim(), password });
    setLoading(false);
    if (failure) {
      setError(authErrorMessage(failure));
      return;
    }
    if (data && "twoFactorRedirect" in data && data.twoFactorRedirect) {
      router.push("/two-factor");
    }
  }

  return (
    <AuthFrame title="Sign in" subtitle="Everything is free. Your data stays yours.">
      <TextField
        label="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        textContentType="emailAddress"
      />
      <TextField
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        textContentType="password"
        onSubmitEditing={submit}
        error={error || undefined}
      />
      <Button label="Sign in" onPress={submit} loading={loading} disabled={!email || !password} />
      <Text className="text-center font-sans text-[0.9375rem] text-body">
        New to Pluthos?{" "}
        <Link href="/sign-up" className="font-sans-semibold text-link">
          Create an account
        </Link>
      </Text>
    </AuthFrame>
  );
}
