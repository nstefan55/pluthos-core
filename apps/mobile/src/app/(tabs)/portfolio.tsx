// SPDX-License-Identifier: AGPL-3.0-only
import { ChartPie } from "lucide-react-native";
import { EmptyState } from "@/components/empty-state";
import { Screen } from "@/components/screen";

export default function PortfolioScreen() {
  return (
    <Screen title="Portfolio">
      <EmptyState icon={ChartPie} title="No investments yet" body="Add a broker connection or keep a portfolio by hand." />
    </Screen>
  );
}
