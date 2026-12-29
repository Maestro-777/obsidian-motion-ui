import type { SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Platform, View, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";
import { readable } from "@/lib/layout";
import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";
import { T } from "./T";

/** Padding for a tab screen's scroll content: the status bar above, the tab bar and Android's create button below. */
export function useScreenPad(): ViewStyle {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    ...readable,
    paddingHorizontal: 16,
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + 12,
    paddingBottom: clearance + (Platform.OS === "android" ? 96 : 16),
  };
}

export function ScreenTitle({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      {detail ? <T v="cap">{detail}</T> : null}
      <T v="large" accessibilityRole="header">
        {title}
      </T>
    </View>
  );
}

export function SectionTitle({ children, trailing }: { children: string; trailing?: ReactNode }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 32, marginBottom: 4, minHeight: 28 }}>
      <T v="body" w={6} accessibilityRole="header">
        {children}
      </T>
      {trailing}
    </View>
  );
}

/** One device pixel between touching rows, from the text edge to the trailing edge. */
export function Line({ inset = 0 }: { inset?: number }) {
  return <View className="h-hairline bg-border" style={{ marginLeft: inset }} />;
}

/** The round seat a row's symbol sits in. */
export function Seat({ icon, tone }: { icon: SFSymbol; tone?: "accent" | "alert" }) {
  const colors = useThemeColors();
  const color = tone === "accent" ? colors.primary : tone === "alert" ? colors.destructive : colors.foreground;
  return (
    <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
      <Icon name={icon} size={19} color={color} />
    </View>
  );
}

export function Empty({ text }: { text: string }) {
  return (
    <View style={{ paddingVertical: 32, alignItems: "center" }}>
      <T v="sub" className="text-muted-foreground">
        {text}
      </T>
    </View>
  );
}
