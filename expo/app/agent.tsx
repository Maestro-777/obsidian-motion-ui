import { router } from "expo-router";
import type { SFSymbol } from "expo-symbols";
import { FlatList, View } from "react-native";
import Animated from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/aria/Icon";
import { Press } from "@/components/aria/Press";
import { Line, Seat, SectionTitle } from "@/components/aria/screen";
import { Lamp, Signal } from "@/components/aria/Signal";
import { font, T } from "@/components/aria/T";
import { useNow } from "@/components/native";
import { when } from "@/lib/format";
import { readable } from "@/lib/layout";
import { useEntrance } from "@/lib/motion";
import { useStore, type AgentAction } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

const links: { name: string; detail: string; icon: SFSymbol; value: string }[] = [
  { name: "Telegram", detail: "Канал общения", icon: "paperplane", value: "на связи" },
  { name: "AI Tunnel", detail: "Шлюз к модели", icon: "bolt", value: "182 мс" },
  { name: "Qwen", detail: "Языковая модель", icon: "brain.head.profile", value: "готова" },
  { name: "База данных", detail: "Заметки, план, финансы", icon: "archivebox", value: "24 мс" },
];

const tools: { name: string; icon: SFSymbol; calls: number }[] = [
  { name: "Напоминания", icon: "bell", calls: 4 },
  { name: "Финансы", icon: "creditcard", calls: 3 },
  { name: "Календарь", icon: "calendar", calls: 2 },
  { name: "Заметки", icon: "note.text", calls: 1 },
];

export default function Agent() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const now = useNow("minute");
  const { actions: history, pending } = useStore();
  const enter = useEntrance("agent");
  const failed = history.filter((a) => a.failed).length;

  const header = (
    <View>
      <Press label="Назад" onPress={() => router.back()} className="self-start" inner="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary">
        <Icon name="chevron.left" size={20} />
      </Press>

      <Animated.View entering={enter(0)} style={{ marginTop: 32 }}>
        <T accessibilityRole="header" style={{ fontFamily: font[7], fontSize: 64, lineHeight: 76, letterSpacing: 10, color: colors.foreground }}>
          ARIA
        </T>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: 4, marginBottom: 16 }}>
          <Lamp />
          <T v="sub" w={5}>
            На связи 6 дней без перерыва
          </T>
        </View>
        <Signal height={88} bars={44} />
      </Animated.View>

      <Animated.View entering={enter(1)} style={{ flexDirection: "row", gap: 8, marginTop: 32 }}>
        {[
          { label: "Действий сегодня", value: String(history.filter((a) => now.getTime() - a.at.getTime() < 86400000).length) },
          { label: "Ждут решения", value: String(pending.length) },
          { label: "Сбоев", value: String(failed) },
        ].map((s) => (
          <View key={s.label} className="flex-1 rounded-card bg-card" style={{ padding: 12, borderWidth: 1, borderColor: "rgba(255,255,255,0.06)" }}>
            <T v="title" num>
              {s.value}
            </T>
            <T v="cap" numberOfLines={2}>
              {s.label}
            </T>
          </View>
        ))}
      </Animated.View>

      <Animated.View entering={enter(2)}>
        <SectionTitle>Подключения</SectionTitle>
        {links.map((l, i) => (
          <View key={l.name}>
            {i > 0 ? <Line inset={52} /> : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
              <Seat icon={l.icon} />
              <View style={{ flex: 1 }}>
                <T>{l.name}</T>
                <T v="cap">{l.detail}</T>
              </View>
              <T v="sub" num className="text-muted-foreground">
                {l.value}
              </T>
              <Lamp size={6} />
            </View>
          </View>
        ))}

        <SectionTitle trailing={<T v="cap">вызовов сегодня</T>}>Инструменты</SectionTitle>
        {tools.map((t, i) => (
          <View key={t.name}>
            {i > 0 ? <Line inset={52} /> : null}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 52 }}>
              <Seat icon={t.icon} />
              <T style={{ flex: 1 }}>{t.name}</T>
              <T w={6} num>
                {t.calls}
              </T>
            </View>
          </View>
        ))}
      </Animated.View>

      <SectionTitle>История</SectionTitle>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<AgentAction>
        data={history}
        keyExtractor={(a) => a.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ ...readable, paddingHorizontal: 16, paddingTop: insets.top + 8, paddingBottom: insets.bottom + 32 }}
        ListHeaderComponent={header}
        ItemSeparatorComponent={() => <Line inset={52} />}
        ListFooterComponent={
          <T v="cap" style={{ marginTop: 32, textAlign: "center" }}>
            Показаны примеры данных
          </T>
        }
        renderItem={({ item }) => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
            <Seat icon={item.icon} tone={item.failed ? "alert" : undefined} />
            <T v="sub" numberOfLines={2} style={{ flex: 1 }} className={item.failed ? "text-destructive" : undefined}>
              {item.text}
            </T>
            <T v="cap" num>
              {when(item.at, now)}
            </T>
          </View>
        )}
      />
    </View>
  );
}
