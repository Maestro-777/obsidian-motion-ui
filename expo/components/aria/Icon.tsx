import { type SFSymbol, SymbolView } from "expo-symbols";
import type { ColorValue } from "react-native";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export function Icon({ name, size = 20, color }: { name: SFSymbol; size?: number; color?: ColorValue }) {
  const colors = useThemeColors();
  return <SymbolView {...symbolProps(name)} size={size} tintColor={color ?? colors.foreground} />;
}
