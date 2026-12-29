import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { tempo, useReduceMotion } from "@/lib/motion";
import { useThemeColors } from "@/lib/theme";

type BarProps = { i: number; n: number; height: number; active: boolean; still: boolean; color: string };

const ease = Easing.inOut(Easing.sin);

function Bar({ i, n, height, active, still, color }: BarProps) {
  // Each bar's own level, so the row reads as a voice and not a ripple.
  const peak = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61 + 0.4));
  const level = useSharedValue(0.08);
  useEffect(() => {
    if (!active) {
      level.value = withSpring(0.08, { dampingRatio: 1, duration: tempo.card });
    } else if (still) {
      level.value = peak;
    } else {
      const beat = 520 + ((i * 137) % 420);
      level.value = withDelay(
        i * 16,
        withRepeat(
          withSequence(withTiming(peak, { duration: beat, easing: ease }), withTiming(Math.max(0.1, peak * 0.3), { duration: beat * 1.25, easing: ease })),
          -1,
          true,
        ),
      );
    }
    return () => cancelAnimation(level);
  }, [active, still, i, peak, level]);
  const edge = Math.sin((Math.PI * (i + 0.5)) / n);
  const style = useAnimatedStyle(() => ({ transform: [{ scaleY: level.value }] }));
  return <Animated.View style={[{ flex: 1, height, borderRadius: 3, backgroundColor: color, opacity: 0.25 + 0.75 * edge }, style]} />;
}

/** Aria's signal: a row of level meters that breathes while she is on line and lies flat when she is not. */
export function Signal({ active = true, bars = 36, height = 56 }: { active?: boolean; bars?: number; height?: number }) {
  const colors = useThemeColors();
  const still = useReduceMotion();
  return (
    <View
      accessibilityRole="image"
      accessibilityLabel={active ? "Сигнал Aria: на связи" : "Сигнал Aria: нет связи"}
      style={{ flexDirection: "row", alignItems: "center", gap: 3, height }}
    >
      {Array.from({ length: bars }, (_, i) => (
        <Bar key={i} i={i} n={bars} height={height} active={active} still={still} color={active ? colors.primary : colors.mutedForeground} />
      ))}
    </View>
  );
}

/** The status lamp: a lime dot with a ring that leaves it once a beat. */
export function Lamp({ color, size = 8 }: { color?: string; size?: number }) {
  const colors = useThemeColors();
  const still = useReduceMotion();
  const fill = color ?? colors.primary;
  const ring = useSharedValue(0);
  useEffect(() => {
    if (still) return;
    ring.value = withRepeat(withTiming(1, { duration: 1800, easing: Easing.out(Easing.cubic) }), -1, false);
    return () => cancelAnimation(ring);
  }, [still, ring]);
  const style = useAnimatedStyle(() => ({ opacity: 0.5 * (1 - ring.value), transform: [{ scale: 1 + ring.value * 2 }] }));
  return (
    <View style={{ width: size, height: size }}>
      <Animated.View style={[{ position: "absolute", width: size, height: size, borderRadius: size / 2, backgroundColor: fill }, style]} />
      <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: fill }} />
    </View>
  );
}
