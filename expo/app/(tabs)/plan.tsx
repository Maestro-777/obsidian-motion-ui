import { router } from "expo-router";
import { useState } from "react";
import { FlatList, View } from "react-native";

import { Check } from "@/components/aria/Check";
import { Press } from "@/components/aria/Press";
import { Line, ScreenTitle, SectionTitle, useScreenPad } from "@/components/aria/screen";
import { T } from "@/components/aria/T";
import { useNow } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { dayStart, longDate, sameDay, time, weekday, when } from "@/lib/format";
import { actions, useStore, type Reminder } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

export default function Plan() {
  const colors = useThemeColors();
  const pad = useScreenPad();
  const now = useNow("minute");
  const { events, reminders } = useStore();
  const [offset, setOffset] = useState(0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = dayStart(now);
    d.setDate(d.getDate() + i);
    return d;
  });
  const day = days[offset];
  const dayEvents = events.filter((e) => sameDay(e.start, day)).sort((a, b) => a.start.getTime() - b.start.getTime());
  const list = [...reminders].sort((a, b) => a.at.getTime() - b.at.getTime());
  const open = list.filter((r) => !r.done).length;

  const header = (
    <View>
      <ScreenTitle title="План" detail={longDate(day)} />
      <View accessibilityRole="tablist" style={{ flexDirection: "row", gap: 4 }}>
        {days.map((d, i) => {
          const on = i === offset;
          const busy = events.some((e) => sameDay(e.start, d)) || reminders.some((r) => !r.done && sameDay(r.at, d));
          return (
            <Press key={i} role="tab" selected={on} haptic className="flex-1" label={longDate(d)} onPress={() => setOffset(i)}>
              <View style={{ alignItems: "center", gap: 8 }}>
                <T v="cap" className={on ? "text-foreground" : undefined}>
                  {weekday(d)}
                </T>
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: on ? colors.primary : "transparent",
                  }}
                >
                  <T w={6} num className={on ? "text-primary-foreground" : undefined}>
                    {d.getDate()}
                  </T>
                </View>
                <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: busy ? colors.mutedForeground : "transparent" }} />
              </View>
            </Press>
          );
        })}
      </View>

      <SectionTitle>События</SectionTitle>
      {dayEvents.length === 0 ? (
        <View style={{ flexDirection: "row", alignItems: "center", minHeight: 56 }}>
          <T v="sub" className="text-muted-foreground" style={{ flex: 1 }}>
            Свободный день
          </T>
          <Press onPress={() => router.push("/new?type=reminder")} inner="min-h-[44px] justify-center rounded-control bg-secondary px-4">
            <T v="sub" w={6}>
              Запланировать
            </T>
          </Press>
        </View>
      ) : (
        dayEvents.map((e, i) => {
          const live = e.start <= now && e.end > now;
          return (
            <View key={e.id}>
              {i > 0 ? <Line inset={100} /> : null}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 64 }}>
                <View style={{ width: 88 }}>
                  <T v="sub" w={6} num className={live ? "text-primary" : undefined}>
                    {time(e.start)}
                  </T>
                  <T v="cap" num>
                    до {time(e.end)}
                  </T>
                </View>
                <View style={{ flex: 1 }}>
                  <T numberOfLines={1}>{e.title}</T>
                  {e.place ? <T v="cap">{e.place}</T> : null}
                </View>
              </View>
            </View>
          );
        })
      )}

      <SectionTitle trailing={<T v="cap" num>{open > 0 ? `осталось ${open}` : "всё сделано"}</T>}>Напоминания</SectionTitle>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<Reminder>
        data={list}
        keyExtractor={(r) => r.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={pad}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ListEmptyComponent={
          <View style={{ paddingVertical: 16 }}>
            <T v="sub" className="text-muted-foreground">
              Напоминаний нет. Создайте первое кнопкой «плюс».
            </T>
          </View>
        }
        ItemSeparatorComponent={() => <Line inset={36} />}
        renderItem={({ item }) => (
          <Press role="checkbox" selected={item.done} haptic label={item.title} onPress={() => actions.toggleReminder(item.id)}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
              <Check done={item.done} />
              <View style={{ flex: 1 }}>
                <T
                  numberOfLines={1}
                  className={item.done ? "text-muted-foreground" : undefined}
                  style={item.done ? { textDecorationLine: "line-through" } : undefined}
                >
                  {item.title}
                </T>
                <T v="cap" num className={!item.done && item.at < now ? "text-destructive" : undefined}>
                  {when(item.at, now)}
                </T>
              </View>
            </View>
          </Press>
        )}
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
