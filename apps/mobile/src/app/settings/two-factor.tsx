// SPDX-License-Identifier: AGPL-3.0-only
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Linking, Platform, Text, View } from "react-native";
import { Button } from "@/components/button";
import { QrCode } from "@/components/qr-code";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

type Mode = "on" | "off" | "codes";
type Step = { kind: "password" } | { kind: "scan"; uri: string; codes: string[] } | { kind: "codes"; codes: string[] } | { kind: "off" };

const TITLES: Record<Mode, string> = {
  on: "Turn on two-factor",
  off: "Turn off two-factor",
  codes: "New backup codes",
};

const INTROS: Record<Mode, string> = {
  on: "Enter your password to start. You'll need an authenticator app, such as the one in your password manager.",
  off: "Enter your password to turn it off. Your account will then be protected by your password alone.",
  codes: "Enter your password to make new backup codes. Your old codes stop working straight away.",
};

/** F-SEC-02: turn two-factor on (password → scan → confirm → backup codes), turn it off, or renew codes. */
export default function TwoFactorSettingsScreen() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const mode: Mode = params.mode === "off" || params.mode === "codes" ? params.mode : "on";
  const [step, setStep] = useState<Step>({ kind: "password" });

  return (
    <Screen title={TITLES[mode]} back={{ label: "Security", fallback: "/settings/security" }}>
      {step.kind === "password" ? <PasswordStep mode={mode} onDone={setStep} /> : null}
      {step.kind === "scan" ? <ScanStep uri={step.uri} onConfirmed={() => setStep({ kind: "codes", codes: step.codes })} /> : null}
      {step.kind === "codes" ? <CodesStep codes={step.codes} /> : null}
      {step.kind === "off" ? <OffStep /> : null}
    </Screen>
  );
}

function PasswordStep({ mode, onDone }: { mode: Mode; onDone: (step: Step) => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError("");
    if (mode === "on") {
      const { data, error: failure } = await authClient.twoFactor.enable({ password });
      setLoading(false);
      if (failure || !data || data.method !== "totp") return setError(authErrorMessage(failure));
      return onDone({ kind: "scan", uri: data.totpURI, codes: data.backupCodes });
    }
    if (mode === "codes") {
      const { data, error: failure } = await authClient.twoFactor.generateBackupCodes({ password });
      setLoading(false);
      if (failure || !data) return setError(authErrorMessage(failure));
      return onDone({ kind: "codes", codes: data.backupCodes });
    }
    const { error: failure } = await authClient.twoFactor.disable({ password });
    setLoading(false);
    if (failure) return setError(authErrorMessage(failure));
    return onDone({ kind: "off" });
  }

  return (
    <>
      <Text className="font-sans text-[0.9375rem] text-body">{INTROS[mode]}</Text>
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
      <Button
        label={mode === "off" ? "Turn off two-factor" : "Continue"}
        onPress={submit}
        loading={loading}
        disabled={password.length === 0}
      />
    </>
  );
}

function ScanStep({ uri, onConfirmed }: { uri: string; onConfirmed: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const secret = new URL(uri).searchParams.get("secret") ?? "";
  const grouped = secret.match(/.{1,4}/g)?.join(" ") ?? secret;

  async function confirm() {
    setLoading(true);
    setError("");
    const { error: failure } = await authClient.twoFactor.verifyTotp({ code: code.trim() });
    setLoading(false);
    if (failure) setError(authErrorMessage(failure));
    else onConfirmed();
  }

  return (
    <>
      <Text className="font-sans text-[0.9375rem] text-body">
        Scan this code with your authenticator app, then type the 6-digit code it shows.
      </Text>
      <View className="items-center gap-3 rounded-lg border border-subtle bg-surface p-4">
        <QrCode value={uri} label="QR code for your authenticator app" />
        <Text className="font-sans text-[0.8125rem] text-muted">Can’t scan it? Type this key instead:</Text>
        <Text selectable className="text-center font-mono text-[0.9375rem] text-primary">
          {grouped}
        </Text>
        {Platform.OS !== "web" ? (
          <Button variant="text" label="Open in authenticator app" onPress={() => Linking.openURL(uri)} />
        ) : null}
      </View>
      <TextField
        label="6-digit code"
        value={code}
        onChangeText={setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        onSubmitEditing={confirm}
        error={error || undefined}
      />
      <Button label="Turn on two-factor" onPress={confirm} loading={loading} disabled={code.trim().length < 6} />
    </>
  );
}

function CodesStep({ codes }: { codes: string[] }) {
  return (
    <>
      <Text className="font-sans text-[0.9375rem] text-body">
        If you lose your phone, each of these codes lets you sign in once. Save them somewhere safe, such as your
        password manager. This is the only time they’re shown.
      </Text>
      <View accessibilityLabel="Backup codes" className="flex-row flex-wrap gap-2 rounded-lg border border-subtle bg-surface p-4">
        {codes.map((code) => (
          <Text key={code} selectable className="w-[47%] font-mono text-[0.9375rem] text-primary">
            {code}
          </Text>
        ))}
      </View>
      <Button label="I've saved them" onPress={() => router.dismissTo("/settings/security")} />
    </>
  );
}

function OffStep() {
  return (
    <>
      <Text className="font-sans text-[0.9375rem] text-body">
        Two-factor is off. You can turn it back on from Security at any time.
      </Text>
      <Button label="Back to Security" onPress={() => router.dismissTo("/settings/security")} />
    </>
  );
}
