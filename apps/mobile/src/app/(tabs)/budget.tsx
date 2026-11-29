// SPDX-License-Identifier: AGPL-3.0-only
import { Wallet } from "lucide-react-native";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";

export default function BudgetScreen() {
  return (
    <Screen title="Budget">
      <EmptyState icon={Wallet} title="No budget yet" body="Give every euro a job once your wallets are in." />
    </Screen>
  );
}
