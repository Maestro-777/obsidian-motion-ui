import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Icon } from "@/components/aria/Icon";
import { Press } from "@/components/aria/Press";
import { Segmented } from "@/components/aria/Segmented";
import { font, T } from "@/components/aria/T";
import { useToast } from "@/components/ui/Toast";
import { dayStart, money, when } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { keyboardScrollProps } from "@/lib/motion";
import { actions, useStore } from "@/lib/store";
import { useThemeColors } from "@/lib/theme";

type Kind = "reminder" | "expense" | "note";

function slots(): { label: string; at: Date }[] {
  const now = new Date();
  const evening = dayStart(now);
  evening.setHours(19);
  const morning = dayStart(now);
  morning.setDate(morning.getDate() + 1);
  morning.setHours(9);
  const list = [{ label: "Через час", at: new Date(now.getTime() + 3600000) }];
  if (evening.getTime() - now.getTime() > 3600000) list.push({ label: "Вечером", at: evening });
  list.push({ label: "Завтра утром", at: morning });
  return list;
}

export default function New() {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const params = useLocalSearchParams<{ type?: string; id?: string }>();
  const { notes, accounts } = useStore();
  const editing = params.id ? notes.find((n) => n.id === params.id) : undefined;

  const [kind, setKind] = useState<Kind>(params.type === "note" || params.type === "expense" ? params.type : "reminder");
  const [title, setTitle] = useState(editing?.title ?? "");
  const [body, setBody] = useState(editing?.body ?? "");
  const [amount, setAmount] = useState("");
  const [times] = useState(slots);
  const [slot, setSlot] = useState(0);
  const [account, setAccount] = useState(accounts[0]?.id ?? "");

  // Typed the way people type money: spaces, a comma or a dot; stored as whole rubles.
  const sum = Math.round(Number(amount.replace(/\s/g, "").replace(",", ".")));
  const ready = title.trim().length > 0 && (kind !== "expense" || (Number.isFinite(sum) && sum > 0));

  const save = () => {
    if (!ready) return;
    const name = title.trim();
    if (kind === "note") {
      actions.saveNote(editing?.id, name, body.trim());
      toast.show({ message: editing ? "Заметка обновлена" : "Заметка сохранена", symbol: "checkmark.circle" });
    } else if (kind === "reminder") {
      actions.addReminder(name, times[slot].at);
      toast.show({ message: `Напомню ${when(times[slot].at, new Date())}`, symbol: "bell" });
    } else {
      actions.addExpense(name, sum, account);
      toast.show({ message: `Расход ${money(sum)} записан`, symbol: "checkmark.circle" });
    }
    success();
    router.back();
  };

  const field = { color: colors.foreground, fontFamily: font[4], fontSize: 17, minHeight: 48, paddingHorizontal: 16, paddingVertical: 12 } as const;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView
        {...keyboardScrollProps}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ ...readable, paddingHorizontal: 16, paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + 12, paddingBottom: 24, gap: 12 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
          <T v="title" accessibilityRole="header">
            {editing ? "Заметка" : "Создать"}
          </T>
          <Press label="Закрыть" onPress={() => router.back()} inner="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary">
            <Icon name="xmark" size={18} />
          </Press>
        </View>

        {editing ? null : (
          <Segmented
            options={[
              { label: "Напомнить", value: "reminder" },
              { label: "Расход", value: "expense" },
              { label: "Заметка", value: "note" },
            ]}
            value={kind}
            onChange={setKind}
          />
        )}

        <TextInput
          value={title}
          onChangeText={setTitle}
          autoFocus={!editing}
          placeholder={kind === "reminder" ? "О чём напомнить" : kind === "expense" ? "На что потратили" : "Заголовок"}
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Название"
          returnKeyType={kind === "reminder" ? "done" : "next"}
          onSubmitEditing={kind === "reminder" ? save : undefined}
          className="rounded-control bg-input"
          style={field}
        />

        {kind === "note" ? (
          <TextInput
            value={body}
            onChangeText={setBody}
            multiline
            placeholder="Текст"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Текст заметки"
            textAlignVertical="top"
            className="rounded-control bg-input"
            style={[field, { minHeight: 160, lineHeight: 22 }]}
          />
        ) : null}

        {kind === "expense" ? (
          <TextInput
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="Сумма, ₽"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Сумма в рублях"
            className="rounded-control bg-input"
            style={[field, { fontFamily: font[6], fontSize: 22, minHeight: 56 }]}
          />
        ) : null}

        {kind === "reminder" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {times.map((t, i) => (
              <Chip key={t.label} label={t.label} on={i === slot} onPress={() => setSlot(i)} />
            ))}
          </View>
        ) : null}

        {kind === "expense" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {accounts.slice(0, 3).map((a) => (
              <Chip key={a.id} label={a.name} on={a.id === account} onPress={() => setAccount(a.id)} />
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={{ ...readable, paddingHorizontal: 16, paddingTop: 8, paddingBottom: insets.bottom + 16 }}>
        <Press
          label="Сохранить"
          onPress={save}
          inner="min-h-[52px] items-center justify-center rounded-control"
          innerStyle={{ backgroundColor: ready ? colors.primary : colors.secondary }}
        >
          <T w={6} className={ready ? "text-primary-foreground" : "text-muted-foreground"}>
            Сохранить
          </T>
        </Press>
      </View>
    </KeyboardAvoidingView>
  );
}

function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const colors = useThemeColors();
  return (
    <Press
      role="tab"
      selected={on}
      haptic
      onPress={onPress}
      inner="min-h-[44px] justify-center rounded-full px-4"
      innerStyle={{ backgroundColor: on ? colors.primary : colors.secondary }}
    >
      <T v="sub" w={6} className={on ? "text-primary-foreground" : undefined}>
        {label}
      </T>
    </Press>
  );
}
