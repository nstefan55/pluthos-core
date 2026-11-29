// SPDX-License-Identifier: AGPL-3.0-only
import { Text, View } from "react-native";
import { Button } from "@/components/button";
import { Screen } from "@/components/screen";
import { signOut, useSession } from "@/lib/auth-client";

export default function MoreScreen() {
  const { data: session } = useSession();
  return (
    <Screen title="More">
      <View className="gap-1 rounded-lg border border-subtle bg-surface p-4">
        <Text className="font-sans-semibold text-base text-primary">{session?.user.name}</Text>
        <Text className="font-sans text-[0.8125rem] text-muted">{session?.user.email}</Text>
      </View>
      <Button label="Sign out" variant="secondary" onPress={() => signOut()} />
    </Screen>
  );
}
