import { Linking, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import { useUpdate } from "@/lib/update";

import { Press } from "./Press";
import { Seat } from "./screen";
import { T } from "./T";

/** Android only: a newer build is in Releases; one tap downloads it and Android offers to install over this one. */
export function UpdateCard() {
  const update = useUpdate();
  if (!update) return null;
  return (
    <Animated.View entering={FadeInDown.duration(260)} style={{ marginBottom: 20 }}>
      <Press label={`Обновить до версии ${update.version}`} onPress={() => Linking.openURL(update.url)}>
        <View className="flex-row items-center rounded-card bg-card" style={{ padding: 12, gap: 12, minHeight: 64 }}>
          <Seat icon="square.and.arrow.down" tone="accent" />
          <View style={{ flex: 1 }}>
            <T v="sub" w={6}>
              Версия {update.version}
            </T>
            <T v="cap">Нажмите, чтобы обновить</T>
          </View>
        </View>
      </Press>
    </Animated.View>
  );
}
