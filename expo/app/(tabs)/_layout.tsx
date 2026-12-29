import { NativeTabs } from "expo-router/native-tabs";
import type { ComponentProps } from "react";

import { usePlatformTabsOptions } from "@/components/native";
import { tabActionTrigger } from "@/components/tab-action-trigger";
import { accent, accentTint, tabAction, tabs } from "@/lib/tabs";

type IconProps = ComponentProps<typeof NativeTabs.Trigger.Icon>;

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  return (
    <NativeTabs {...platform} tintColor={accent} indicatorColor={accentTint} labelVisibilityMode="labeled">
      {tabs.map((tab) => (
        <NativeTabs.Trigger key={tab.name} name={tab.name}>
          <NativeTabs.Trigger.Icon {...({ sf: tab.sf, md: tab.md } as IconProps)} />
          <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
        </NativeTabs.Trigger>
      ))}
      {tabActionTrigger(tabAction)}
    </NativeTabs>
  );
}
