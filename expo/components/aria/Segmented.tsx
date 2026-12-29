import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { innerRadius, radius, useThemeColors } from "@/lib/theme";

import { T } from "./T";

const INSET = 3;

/** A choice of two or three: the lit segment slides to the one picked. */
export function Segmented<V extends string>({ options, value, onChange }: { options: { label: string; value: V }[]; value: V; onChange: (v: V) => void }) {
  const colors = useThemeColors();
  const [width, setWidth] = useState(0);
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  const segment = width / options.length;
  const x = useSharedValue(0);
  useEffect(() => {
    x.value = withSpring(index * segment, { dampingRatio: 1, duration: 320 });
  }, [index, segment, x]);
  const lit = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View
      accessibilityRole="tablist"
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", backgroundColor: colors.secondary, borderRadius: radius.control }}
    >
      {width > 0 ? (
        <Animated.View
          style={[
            {
              position: "absolute",
              top: INSET,
              bottom: INSET,
              left: INSET,
              width: segment - INSET * 2,
              borderRadius: innerRadius(radius.control, INSET),
              backgroundColor: colors.border,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.08)",
            },
            lit,
          ]}
        />
      ) : null}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={{ flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center" }}
            onPress={() => {
              if (on) return;
              tick();
              onChange(o.value);
            }}
          >
            <T v="sub" w={on ? 6 : 5} className={on ? "text-foreground" : "text-muted-foreground"}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}
