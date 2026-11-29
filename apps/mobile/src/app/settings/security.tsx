// SPDX-License-Identifier: AGPL-3.0-only
import { DEFAULT_LOCALE, localeSchema } from "@pluthos/domain";
import { router } from "expo-router";
import { KeyRound, Laptop, ShieldCheck } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { Button } from "@/components/button";
import { ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { StatusPill } from "@/components/status-pill";
import { authClient, useSession } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/auth-errors";
import { deviceName } from "@/lib/device-name";

interface DeviceSession {
  id: string;
  token: string;
  userAgent?: string | null | undefined;
  updatedAt: Date | string;
}

/** F-SEC-02: two-factor, password and the signed-in devices list. */
export default function SecurityScreen() {
  const { data: session } = useSession();
  const twoFactorOn = Boolean(session?.user.twoFactorEnabled);
  const locale = localeSchema.catch(DEFAULT_LOCALE).parse(session?.user.locale);

  return (
    <Screen title="Security" back={{ label: "More", fallback: "/more" }}>
      <Section title="Two-factor authentication" description="A code from an authenticator app at every sign-in.">
        <ListRow
          icon={ShieldCheck}
          title="Authenticator app"
          subtitle={twoFactorOn ? "Asked for at every sign-in" : "Not set up"}
          trailing={<StatusPill tone={twoFactorOn ? "positive" : "neutral"} label={twoFactorOn ? "On" : "Off"} />}
          onPress={twoFactorOn ? undefined : () => router.push("/settings/two-factor")}
        />
        {twoFactorOn ? (
          <ListRow
            title="New backup codes"
            subtitle="Replaces the old ones"
            onPress={() => router.push({ pathname: "/settings/two-factor", params: { mode: "codes" } })}
          />
        ) : null}
        {twoFactorOn ? (
          <ListRow
            title="Turn off two-factor"
            subtitle="Sign in with your password only"
            onPress={() => router.push({ pathname: "/settings/two-factor", params: { mode: "off" } })}
          />
        ) : null}
      </Section>

      <Section title="Password">
        <ListRow icon={KeyRound} title="Change password" onPress={() => router.push("/settings/password")} />
      </Section>

      <Devices currentId={session?.session.id} locale={locale} />
    </Screen>
  );
}

function Devices({ currentId, locale }: { currentId: string | undefined; locale: string }) {
  const [sessions, setSessions] = useState<DeviceSession[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    authClient.listSessions().then(({ data, error: failure }) => {
      if (!active) return;
      if (failure) setError(authErrorMessage(failure));
      else setSessions(data);
    });
    return () => {
      active = false;
    };
  }, [version]);

  async function signOut(target: DeviceSession | "others") {
    setBusy(target === "others" ? "others" : target.id);
    setError("");
    const { error: failure } =
      target === "others"
        ? await authClient.revokeOtherSessions()
        : await authClient.revokeSession({ token: target.token });
    setBusy(null);
    if (failure) setError(authErrorMessage(failure));
    else setVersion((value) => value + 1);
  }

  const when = new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short" });
  const others = (sessions ?? []).filter((device) => device.id !== currentId);

  return (
    <View className="gap-3">
      <Section title="Signed-in devices" description="Sign out of any device you don't recognise.">
        {sessions === null && !error ? <ListRow title="Loading…" /> : null}
        {(sessions ?? []).map((device) => {
          const current = device.id === currentId;
          const name = deviceName(device.userAgent);
          return (
            <ListRow
              key={device.id}
              icon={Laptop}
              title={name}
              subtitle={current ? "This device" : `Last active ${when.format(new Date(device.updatedAt))}`}
              trailing={
                current ? null : (
                  <Button
                    variant="text"
                    label="Sign out"
                    accessibilityLabel={`Sign out ${name}`}
                    loading={busy === device.id}
                    onPress={() => signOut(device)}
                  />
                )
              }
            />
          );
        })}
      </Section>
      {error ? (
        <Text role="alert" className="font-sans text-[0.8125rem] text-status-negative-text">
          ⚠ {error}
        </Text>
      ) : null}
      {others.length > 0 ? (
        <Button
          variant="secondary"
          label="Sign out of all other devices"
          loading={busy === "others"}
          onPress={() => signOut("others")}
        />
      ) : null}
    </View>
  );
}
