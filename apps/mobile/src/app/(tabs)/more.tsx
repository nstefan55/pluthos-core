// SPDX-License-Identifier: AGPL-3.0-only
import { router } from "expo-router";
import { Shield, UserRound } from "lucide-react-native";
import { Button } from "@/components/button";
import { ListRow } from "@/components/list-row";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { signOut, useSession } from "@/lib/auth-client";

export default function MoreScreen() {
  const { data: session } = useSession();
  return (
    <Screen title="More">
      <Section title="Settings">
        <ListRow
          icon={UserRound}
          title="Profile"
          subtitle={session?.user.email}
          onPress={() => router.push("/settings/profile")}
        />
        <ListRow
          icon={Shield}
          title="Security"
          subtitle="Two-factor, password and devices"
          onPress={() => router.push("/settings/security")}
        />
      </Section>
      <Button label="Sign out" variant="secondary" onPress={() => signOut()} />
    </Screen>
  );
}
