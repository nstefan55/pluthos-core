// SPDX-License-Identifier: AGPL-3.0-only
import { Gauge } from "lucide-react-native";
import { Text, View } from "react-native";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";
import { useSession } from "@/lib/auth-client";

export default function DashboardScreen() {
  const { data: session } = useSession();
  const firstName = session?.user.name.split(" ")[0];
  return (
    <Screen title="Dashboard">
      <View className="gap-1 rounded-xl bg-brand p-5">
        <Text className="font-sans-semibold text-xs uppercase tracking-[0.06em] text-on-brand-muted">
          Safe to spend
        </Text>
        <Text className="font-sans-bold text-[2.5rem] text-on-brand">—</Text>
        <Text className="font-sans text-[0.8125rem] text-on-brand-muted">
          {firstName ? `Welcome, ${firstName}. ` : ""}Add a wallet to see this.
        </Text>
      </View>
      <EmptyState
        icon={Gauge}
        title="Nothing to show yet"
        body="Your budget health, cash flow and bills will appear here once you add a wallet."
      />
    </Screen>
  );
}
