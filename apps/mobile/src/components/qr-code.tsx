// SPDX-License-Identifier: AGPL-3.0-only
import { light } from "@pluthos/design/theme";
import QRCode from "qrcode";
import { View } from "react-native";
import Svg, { Path } from "react-native-svg";

interface QrCodeProps {
  value: string;
  /** What a screen reader says instead of the pattern. */
  label: string;
  size?: number;
}

/**
 * A QR code drawn as one SVG path. It is always dark on light, in both themes, because many
 * authenticator apps can't read an inverted code; the colours are the light theme's tokens.
 */
export function QrCode({ value, label, size = 200 }: QrCodeProps) {
  const { modules } = QRCode.create(value, { errorCorrectionLevel: "M" });
  const quiet = 4;
  const extent = modules.size + quiet * 2;
  let path = "";
  for (let row = 0; row < modules.size; row++) {
    for (let col = 0; col < modules.size; col++) {
      if (modules.get(row, col)) path += `M${col + quiet} ${row + quiet}h1v1h-1z`;
    }
  }
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={label} className="self-center rounded-md">
      <Svg width={size} height={size} viewBox={`0 0 ${extent} ${extent}`}>
        <Path d={`M0 0h${extent}v${extent}H0z`} fill={light.bg.surface} />
        <Path d={path} fill={light.text.primary} />
      </Svg>
    </View>
  );
}
