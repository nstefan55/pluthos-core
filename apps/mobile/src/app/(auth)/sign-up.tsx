// SPDX-License-Identifier: AGPL-3.0-only
import { matchLocale } from "@pluthos/domain";
import { Link } from "expo-router";
import { useState } from "react";
import { Text } from "react-native";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { authErrorMessage } from "@/lib/auth-errors";
import { signUp } from "@/lib/auth-client";

const MIN_PASSWORD = 12;

export default function SignUpScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordHint =
    password.length > 0 && password.length < MIN_PASSWORD ? `Use at least ${MIN_PASSWORD} characters.` : undefined;

  async function submit() {
    setLoading(true);
    setError("");
    // The region starts as the device's, matched to the supported list; the profile can change it.
    const locale = matchLocale(Intl.DateTimeFormat().resolvedOptions().locale);
    const { error: failure } = await signUp.email({ name: name.trim(), email: email.trim(), password, locale });
    setLoading(false);
    if (failure) setError(authErrorMessage(failure));
  }

  return (
    <AuthFrame title="Create your account" subtitle="One app for spending, budgeting and investing.">
      <TextField label="Name" value={name} onChangeText={setName} autoComplete="name" textContentType="name" />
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
        autoComplete="new-password"
        textContentType="newPassword"
        error={passwordHint ?? (error || undefined)}
      />
      <Button
        label="Create account"
        onPress={submit}
        loading={loading}
        disabled={!name || !email || password.length < MIN_PASSWORD}
      />
      <Text className="text-center font-sans text-[0.9375rem] text-body">
        Already have an account?{" "}
        <Link href="/" className="font-sans-semibold text-link">
          Sign in
        </Link>
      </Text>
    </AuthFrame>
  );
}
