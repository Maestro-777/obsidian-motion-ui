import { router } from "expo-router";
import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from "react-native";
import Animated, { FadeOut, LinearTransition } from "react-native-reanimated";

import { Icon } from "@/components/aria/Icon";
import { Press } from "@/components/aria/Press";
import { Empty, Line, ScreenTitle, useScreenPad } from "@/components/aria/screen";
import { Segmented } from "@/components/aria/Segmented";
import { font, T } from "@/components/aria/T";
import { useNow } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { useToast } from "@/components/ui/Toast";
import { when } from "@/lib/format";
import { actions, useStore, type Note } from "@/lib/store";
import { tabAction } from "@/lib/tabs";
import { useThemeColors } from "@/lib/theme";

type Box = "active" | "archive";

export default function Notes() {
  const colors = useThemeColors();
  const pad = useScreenPad();
  const now = useNow("minute");
  const { notes } = useStore();
  const toast = useToast();
  const [box, setBox] = useState<Box>("active");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = notes
    .filter((n) => n.archived === (box === "archive"))
    .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q));

  const move = (note: Note) => {
    const to = !note.archived;
    actions.archiveNote(note.id, to);
    toast.show({
      message: to ? "Заметка в архиве" : "Заметка возвращена",
      action: { label: "Отменить", onPress: () => actions.archiveNote(note.id, !to) },
    });
  };

  const header = (
    <View style={{ marginBottom: 8 }}>
      <ScreenTitle title="Заметки" />
      <View className="rounded-control bg-input" style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, minHeight: 44 }}>
        <Icon name="magnifyingglass" size={18} color={colors.mutedForeground} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Поиск"
          placeholderTextColor={colors.mutedForeground}
          accessibilityLabel="Поиск по заметкам"
          returnKeyType="search"
          autoCorrect={false}
          style={{ flex: 1, minHeight: 44, color: colors.foreground, fontFamily: font[4], fontSize: 17 }}
        />
      </View>
      <View style={{ marginTop: 12 }}>
        <Segmented
          options={[
            { label: "Активные", value: "active" },
            { label: "Архив", value: "archive" },
          ]}
          value={box}
          onChange={setBox}
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <View className="flex-1 bg-background">
        <FlatList<Note>
          data={shown}
          keyExtractor={(n) => n.id}
          contentInsetAdjustmentBehavior="automatic"
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={pad}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={header}
          ListEmptyComponent={<Empty text={q ? "Ничего не найдено" : box === "archive" ? "Архив пуст" : "Заметок пока нет"} />}
          ItemSeparatorComponent={() => <Line />}
          renderItem={({ item }) => (
            <Animated.View exiting={FadeOut.duration(140)} layout={LinearTransition.springify().damping(26).stiffness(220).mass(1)} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
              <Press className="flex-1" label={item.title} onPress={() => router.push(`/new?type=note&id=${item.id}`)}>
                <View style={{ paddingVertical: 12 }}>
                  <T w={6} numberOfLines={1}>
                    {item.title}
                  </T>
                  <T v="sub" numberOfLines={2} className="text-muted-foreground" style={{ marginTop: 2 }}>
                    {item.body}
                  </T>
                  <T v="cap" num style={{ marginTop: 8 }}>
                    {when(item.updated, now)}
                  </T>
                </View>
              </Press>
              <Press
                label={item.archived ? "Вернуть из архива" : "В архив"}
                haptic
                onPress={() => move(item)}
                inner="h-[44px] w-[44px] items-center justify-center rounded-full bg-secondary"
              >
                <Icon name={item.archived ? "arrow.uturn.backward" : "archivebox"} size={18} color={colors.mutedForeground} />
              </Press>
            </Animated.View>
          )}
        />
        <TabActionFab action={tabAction} />
      </View>
    </KeyboardAvoidingView>
  );
}
