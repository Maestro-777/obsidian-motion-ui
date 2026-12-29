import { useEffect } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { useThemeColors } from "@/lib/theme";

import { Icon } from "./Icon";

/** A reminder's mark: the ring fills with the lamp's lime and the tick lands in it. */
export function Check({ done }: { done: boolean }) {
  const colors = useThemeColors();
  const fill = useSharedValue(done ? 1 : 0);
  useEffect(() => {
    fill.value = withSpring(done ? 1 : 0, { dampingRatio: done ? 0.7 : 1, duration: 320 });
  }, [done, fill]);
  const style = useAnimatedStyle(() => ({ opacity: Math.min(1, fill.value), transform: [{ scale: 0.4 + 0.6 * fill.value }] }));
  return (
    <View style={{ width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderColor: done ? colors.primary : colors.mutedForeground, alignItems: "center", justifyContent: "center" }}>
      <Animated.View style={[{ position: "absolute", width: 24, height: 24, borderRadius: 12, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }, style]}>
        <Icon name="checkmark" size={15} color={colors.primaryForeground} />
      </Animated.View>
    </View>
  );
}
