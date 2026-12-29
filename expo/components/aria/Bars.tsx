import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { tempo } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

import { T } from "./T";

export type BarDatum = { key: string; label: string; value: number };

function Column({ i, share, height, on, color }: { i: number; share: number; height: number; on: boolean; color: string }) {
  const grown = useSharedValue(0);
  useEffect(() => {
    grown.value = withDelay(i * 35, withSpring(share, { dampingRatio: 1, duration: tempo.screen }));
  }, [share, i, grown]);
  const style = useAnimatedStyle(() => ({ height: Math.max(4, grown.value * height) }));
  return <Animated.View style={[{ width: "100%", borderRadius: 6, backgroundColor: color, opacity: on ? 1 : 0.9 }, style]} />;
}

/** Spending by day or week: the bars rise and settle; a tap picks one. */
export function Bars({
  data,
  selected,
  onSelect,
  height = 120,
  labels = true,
}: {
  data: BarDatum[];
  selected?: string;
  onSelect?: (key: string) => void;
  height?: number;
  labels?: boolean;
}) {
  const colors = useThemeColors();
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ flexDirection: "row", gap: labels ? 8 : 3 }}>
      {data.map((d, i) => {
        const on = d.key === selected;
        const column = (
          <>
            <View style={{ height, justifyContent: "flex-end" }}>
              <Column i={i} share={d.value / max} height={height} on={on} color={on ? colors.primary : colors.border} />
            </View>
            {labels ? (
              <T v="cap" w={on ? 6 : 4} className={on ? "text-foreground" : undefined} style={{ textAlign: "center", marginTop: 8 }}>
                {d.label}
              </T>
            ) : null}
          </>
        );
        if (!onSelect) return <View key={d.key} style={{ flex: 1 }}>{column}</View>;
        return (
          <Pressable
            key={d.key}
            accessibilityRole="button"
            accessibilityLabel={`${d.label}: ${d.value} ₽`}
            accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 44 }}
            onPress={() => {
              tick();
              onSelect(d.key);
            }}
          >
            {column}
          </Pressable>
        );
      })}
    </View>
  );
}
