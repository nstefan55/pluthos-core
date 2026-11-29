// SPDX-License-Identifier: AGPL-3.0-only
import { useState } from "react";
import { AuthFrame } from "@/components/auth-frame";
import { Button } from "@/components/button";
import { TextField } from "@/components/text-field";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";

/** Second step of sign-in when the account has two-factor turned on (F-SEC-02). */
export default function TwoFactorScreen() {
  const [code, setCode] = useState("");
  const [useBackup, setUseBackup] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError("");
    const { error: failure } = useBackup
      ? await authClient.twoFactor.verifyBackupCode({ code: code.trim() })
      : await authClient.twoFactor.verifyTotp({ code: code.trim() });
    setLoading(false);
    if (failure) setError(authErrorMessage(failure));
  }

  return (
    <AuthFrame
      title="Enter your code"
      subtitle={useBackup ? "Type one of your backup codes." : "Open your authenticator app and type the 6-digit code."}
    >
      <TextField
        label={useBackup ? "Backup code" : "Authentication code"}
        value={code}
        onChangeText={setCode}
        autoCapitalize="none"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        keyboardType={useBackup ? "default" : "number-pad"}
        onSubmitEditing={submit}
        error={error || undefined}
      />
      <Button label="Continue" onPress={submit} loading={loading} disabled={code.trim().length < 6} />
      <Button
        label={useBackup ? "Use authenticator code" : "Use a backup code"}
        variant="secondary"
        onPress={() => {
          setUseBackup(!useBackup);
          setCode("");
          setError("");
        }}
      />
    </AuthFrame>
  );
}
