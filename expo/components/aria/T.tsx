import { Text, type TextProps } from "react-native";

import { cn } from "@/lib/utils";

export const font = { 4: "Onest_400Regular", 5: "Onest_500Medium", 6: "Onest_600SemiBold", 7: "Onest_700Bold" } as const;

const variants = {
  cap: "text-[13px] leading-[18px] text-muted-foreground",
  sub: "text-[15px] leading-[20px] text-foreground",
  body: "text-[17px] leading-[22px] text-foreground",
  title: "text-[22px] leading-[28px] text-foreground",
  large: "text-[28px] leading-[34px] text-foreground",
};
const tracking = { cap: 0, sub: 0, body: -0.1, title: -0.4, large: -0.8 };

type Props = TextProps & { v?: keyof typeof variants; w?: keyof typeof font; num?: boolean };

/** The app's one text: Onest, with the weight as a face so it is the same on iPhone, Android and Quick view. */
export function T({ v = "body", w, num, className, style, ...props }: Props) {
  const weight = w ?? (v === "title" || v === "large" ? 6 : 4);
  return (
    <Text
      className={cn(variants[v], className)}
      style={[{ fontFamily: font[weight], letterSpacing: tracking[v] }, num ? { fontVariant: ["tabular-nums"] } : null, style]}
      {...props}
    />
  );
}
