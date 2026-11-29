// SPDX-License-Identifier: AGPL-3.0-only
import { ReceiptText } from "lucide-react-native";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";

export default function ExpensesScreen() {
  return (
    <Screen title="Expenses">
      <EmptyState icon={ReceiptText} title="No transactions yet" body="Add one with the + button, or import a CSV file." />
    </Screen>
  );
}
