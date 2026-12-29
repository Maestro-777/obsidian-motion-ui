import { useState } from "react";
import { FlatList, ScrollView, View } from "react-native";

import { Bars } from "@/components/aria/Bars";
import { Icon } from "@/components/aria/Icon";
import { Press } from "@/components/aria/Press";
import { Empty, Line, ScreenTitle, Seat, SectionTitle, useScreenPad } from "@/components/aria/screen";
import { Segmented } from "@/components/aria/Segmented";
import { font, T } from "@/components/aria/T";
import { useNow } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { RollingNumber } from "@/components/ui/RollingNumber";
import { dayStart, money, shortDate, time, weekday } from "@/lib/format";
import { useStore, type Op } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

type Period = "week" | "month";

export default function Money() {
  const colors = useThemeColors();
  const pad = useScreenPad();
  const now = useNow("hour");
  const { accounts, ops } = useStore();
  const [account, setAccount] = useState<string>("all");
  const [period, setPeriod] = useState<Period>("week");
  const [picked, setPicked] = useState<string | undefined>();

  const mine = account === "all" ? ops : ops.filter((o) => o.accountId === account);
  const total = account === "all" ? accounts.reduce((s, a) => s + a.balance, 0) : (accounts.find((a) => a.id === account)?.balance ?? 0);

  const today = dayStart(now);
  const spans = Array.from({ length: period === "week" ? 7 : 4 }, (_, i) => {
    const size = period === "week" ? 1 : 7;
    const count = period === "week" ? 7 : 4;
    const from = new Date(today);
    from.setDate(from.getDate() - (count - i) * size + 1);
    const to = new Date(from);
    to.setDate(to.getDate() + size);
    const inside = mine.filter((o) => o.at >= from && o.at < to);
    return {
      key: `${period}${i}`,
      label: period === "week" ? weekday(from) : shortDate(from),
      value: inside.filter((o) => o.amount < 0).reduce((s, o) => s - o.amount, 0),
      income: inside.filter((o) => o.amount > 0).reduce((s, o) => s + o.amount, 0),
    };
  });
  const spent = spans.reduce((s, x) => s + x.value, 0);
  const earned = spans.reduce((s, x) => s + x.income, 0);
  const lit = spans.find((s) => s.key === picked) ?? spans[spans.length - 1];

  const header = (
    <View>
      <ScreenTitle title="Финансы" />
      <T v="cap">{account === "all" ? "Все счета" : accounts.find((a) => a.id === account)?.name}</T>
      <RollingNumber value={total} format={(v) => money(v)} size={44} weight="semibold" fontFamily={font[6]} color={colors.foreground} />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -16, marginTop: 16 }}
        contentContainerStyle={{ paddingHorizontal: 16, gap: 8 }}
      >
        {[{ id: "all", name: "Все", icon: "square.grid.2x2" as const, balance: accounts.reduce((s, a) => s + a.balance, 0) }, ...accounts].map((a) => {
          const on = a.id === account;
          return (
            <Press
              key={a.id}
              role="tab"
              selected={on}
              haptic
              label={`${a.name}, ${money(a.balance)}`}
              onPress={() => setAccount(a.id)}
              inner="rounded-card bg-card"
              innerStyle={{ width: 132, padding: 12, borderWidth: 1, borderColor: on ? colors.primary : "rgba(255,255,255,0.06)" }}
            >
              <Icon name={a.icon} size={18} color={on ? colors.primary : colors.mutedForeground} />
              <T v="cap" style={{ marginTop: 12 }}>
                {a.name}
              </T>
              <T v="sub" w={6} num numberOfLines={1}>
                {money(a.balance)}
              </T>
            </Press>
          );
        })}
      </ScrollView>

      <View style={{ marginTop: 32 }}>
        <Segmented
          options={[
            { label: "Неделя", value: "week" },
            { label: "Месяц", value: "month" },
          ]}
          value={period}
          onChange={(p) => {
            setPeriod(p);
            setPicked(undefined);
          }}
        />
      </View>

      <View style={{ flexDirection: "row", alignItems: "flex-end", marginTop: 16, marginBottom: 12 }}>
        <View style={{ flex: 1 }}>
          <T v="cap">Расходы · {lit.label}</T>
          <RollingNumber value={lit.value} format={(v) => money(v)} size={22} weight="semibold" fontFamily={font[6]} color={colors.foreground} />
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <T v="cap" num>
            Всего {money(-spent)}
          </T>
          <T v="cap" num className="text-primary">
            Доход {money(earned, true)}
          </T>
        </View>
      </View>
      <Bars data={spans} selected={lit.key} onSelect={setPicked} height={128} />

      <SectionTitle>Операции</SectionTitle>
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <FlatList<Op>
        data={mine.slice(0, 40)}
        keyExtractor={(o) => o.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={pad}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={header}
        ListEmptyComponent={<Empty text="По этому счёту пока нет операций" />}
        ItemSeparatorComponent={() => <Line inset={52} />}
        renderItem={({ item }) => (
          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60 }}>
            <Seat icon={item.icon} tone={item.amount > 0 ? "accent" : undefined} />
            <View style={{ flex: 1 }}>
              <T numberOfLines={1}>{item.title}</T>
              <T v="cap">{item.category}</T>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <T w={6} num className={item.amount > 0 ? "text-primary" : undefined}>
                {money(item.amount, true)}
              </T>
              <T v="cap" num>
                {dayStart(item.at).getTime() === today.getTime() ? time(item.at) : shortDate(item.at)}
              </T>
            </View>
          </View>
        )}
      />
      <TabActionFab action={tabAction} />
    </View>
  );
}
