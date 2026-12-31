import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { Bars } from "@/components/aria/Bars";
import { Check } from "@/components/aria/Check";
import { Icon } from "@/components/aria/Icon";
import { Press } from "@/components/aria/Press";
import { Line, ScreenTitle, Seat, SectionTitle, useScreenPad } from "@/components/aria/screen";
import { Lamp, Signal } from "@/components/aria/Signal";
import { UpdateCard } from "@/components/aria/UpdateCard";
import { font, T } from "@/components/aria/T";
import { useNow } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { useToast } from "@/components/ui/Toast";
import { dayStart, longDate, money, sameDay, weekday, when } from "@/lib/format";
import { success } from "@/lib/haptics";
import { useEntrance } from "@/lib/motion";
import { actions, useStore } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

const settle = LinearTransition.springify().damping(26).stiffness(220).mass(1);

export default function Today() {
  const colors = useThemeColors();
  const pad = useScreenPad();
  const now = useNow("minute");
  const store = useStore();
  const toast = useToast();
  const enter = useEntrance("today");

  const next = [
    ...store.events.filter((e) => e.end > now).map((e) => ({ id: e.id, at: e.start, title: e.title, detail: e.place, reminder: false, done: false })),
    ...store.reminders.filter((r) => !r.done || sameDay(r.at, now)).map((r) => ({ id: r.id, at: r.at, title: r.title, detail: undefined, reminder: true, done: r.done })),
  ]
    .filter((x) => x.done || x.at.getTime() > now.getTime() - 3600000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 5);
  const firstOpen = next.find((x) => !x.done)?.id;

  const total = store.accounts.reduce((s, a) => s + a.balance, 0);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = dayStart(now);
    day.setDate(day.getDate() - 6 + i);
    const value = store.ops.filter((o) => o.amount < 0 && sameDay(o.at, day)).reduce((s, o) => s - o.amount, 0);
    return { key: String(i), label: weekday(day), value };
  });
  const spentToday = week[6].value;
  const last = store.actions[0];

  return (
    <View className="flex-1 bg-background">
      <ScrollView contentInsetAdjustmentBehavior="automatic" contentContainerStyle={pad} showsVerticalScrollIndicator={false}>
        <ScreenTitle title="Сегодня" detail={longDate(now)} />
        <UpdateCard />

        <Animated.View entering={enter(0)}>
          <Press label="Aria на связи. Открыть состояние агента" onPress={() => router.push("/agent")}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <Lamp />
              <T v="sub" w={5} style={{ flex: 1 }}>
                Aria на связи
              </T>
              {last ? <T v="cap">{when(last.at, now)}</T> : null}
              <Icon name="chevron.right" size={16} color={colors.mutedForeground} />
            </View>
            <Signal height={64} />
          </Press>
        </Animated.View>

        {store.pending.map((p) => (
          <Animated.View key={p.id} entering={enter(1)} exiting={FadeOut.duration(140)} layout={settle} style={{ marginTop: 32 }}>
            <View
              className="rounded-card bg-card"
              style={{ padding: 16, borderWidth: 1, borderColor: "rgba(255,255,255,0.08)" }}
            >
              <T v="cap">Ждёт вашего решения</T>
              <T v="title" num style={{ marginTop: 4 }}>
                {p.title}
              </T>
              <T v="sub" className="text-muted-foreground">
                {p.detail}
              </T>
              <View style={{ flexDirection: "row", gap: 8, marginTop: 16 }}>
                <Press
                  className="flex-1"
                  inner="min-h-[48px] items-center justify-center rounded-control bg-secondary"
                  onPress={() => {
                    actions.reject(p.id);
                    toast.show({ message: "Перевод отклонён" });
                  }}
                >
                  <T v="sub" w={6}>
                    Отклонить
                  </T>
                </Press>
                <Press
                  className="flex-1"
                  inner="min-h-[48px] items-center justify-center rounded-control bg-primary"
                  onPress={() => {
                    success();
                    actions.confirm(p.id);
                    toast.show({ message: "Перевод выполнен", symbol: "checkmark.circle" });
                  }}
                >
                  <T v="sub" w={6} className="text-primary-foreground">
                    Подтвердить
                  </T>
                </Press>
              </View>
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={enter(2)} layout={settle}>
          <SectionTitle>Дальше</SectionTitle>
          {next.map((item, i) => (
            <View key={item.id}>
              {i > 0 ? <Line inset={116} /> : null}
              <Press
                role={item.reminder ? "checkbox" : "button"}
                selected={item.reminder ? item.done : undefined}
                haptic={item.reminder}
                label={`${item.title}, ${when(item.at, now)}`}
                onPress={() => (item.reminder ? actions.toggleReminder(item.id) : router.navigate("/plan"))}
              >
                <View style={{ flexDirection: "row", alignItems: "center", minHeight: 56, gap: 12 }}>
                  <T v="sub" w={5} num numberOfLines={1} style={{ width: 104 }} className={item.id === firstOpen ? "text-primary" : "text-muted-foreground"}>
                    {when(item.at, now)}
                  </T>
                  <View style={{ flex: 1 }}>
                    <T
                      numberOfLines={1}
                      className={item.done ? "text-muted-foreground" : undefined}
                      style={item.done ? { textDecorationLine: "line-through" } : undefined}
                    >
                      {item.title}
                    </T>
                    {item.detail ? <T v="cap">{item.detail}</T> : null}
                  </View>
                  {item.reminder ? <Check done={item.done} /> : <Icon name="calendar" size={18} color={colors.mutedForeground} />}
                </View>
              </Press>
            </View>
          ))}
        </Animated.View>

        <Animated.View entering={enter(3)} layout={settle}>
          <SectionTitle>Деньги</SectionTitle>
          <Press label={`Баланс ${money(total)}. Открыть финансы`} onPress={() => router.navigate("/money")}>
            <View style={{ flexDirection: "row", alignItems: "flex-end", gap: 16, paddingVertical: 8 }}>
              <View style={{ flex: 1 }}>
                <RollingNumber value={total} format={(v) => money(v)} size={34} weight="semibold" fontFamily={font[6]} color={colors.foreground} />
                <T v="cap" num style={{ marginTop: 4 }}>
                  {spentToday > 0 ? `Сегодня ${money(-spentToday)}` : "Сегодня без трат"}
                </T>
              </View>
              <View style={{ width: 96 }}>
                <Bars data={week} selected="6" height={44} labels={false} />
              </View>
            </View>
          </Press>
        </Animated.View>

        <Animated.View entering={enter(4)} layout={settle}>
          <SectionTitle>Aria сделала</SectionTitle>
          {store.actions.slice(0, 3).map((a, i) => (
            <View key={a.id}>
              {i > 0 ? <Line inset={52} /> : null}
              <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
                <Seat icon={a.icon} tone={a.failed ? "alert" : undefined} />
                <T v="sub" numberOfLines={2} style={{ flex: 1 }}>
                  {a.text}
                </T>
                <T v="cap" num>
                  {when(a.at, now)}
                </T>
              </View>
            </View>
          ))}
        </Animated.View>
      </ScrollView>
      <TabActionFab action={tabAction} />
    </View>
  );
}

