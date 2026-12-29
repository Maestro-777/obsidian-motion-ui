import type { ReactNode } from "react";
import { Pressable, type StyleProp, View, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";

import { tick } from "@/lib/haptics";
import { tempo } from "@/lib/motion";
import { cn } from "@/lib/utils";

type Props = {
  children: ReactNode;
  onPress?: () => void;
  label?: string;
  /** Classes for the pressable itself: its place in the layout. */
  className?: string;
  /** Classes for the surface that dips under the finger. */
  inner?: string;
  innerStyle?: StyleProp<ViewStyle>;
  role?: "button" | "tab" | "checkbox" | "link";
  selected?: boolean;
  haptic?: boolean;
};

const spring = { dampingRatio: 1, duration: tempo.press };

/** Every tappable in the app: it dips to 0.97 under the finger and settles back. */
export function Press({ children, onPress, label, className, inner, innerStyle, role = "button", selected, haptic }: Props) {
  const scale = useSharedValue(1);
  const dip = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Pressable
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={selected === undefined ? undefined : { selected, checked: selected }}
      className={cn("min-h-[44px] justify-center", className)}
      onPressIn={() => {
        scale.value = withSpring(0.97, spring);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, spring);
      }}
      onPress={() => {
        if (haptic) tick();
        onPress?.();
      }}
    >
      <Animated.View style={dip}>
        <View className={inner} style={innerStyle}>
          {children}
        </View>
      </Animated.View>
    </Pressable>
  );
}
