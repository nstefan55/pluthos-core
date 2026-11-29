// SPDX-License-Identifier: AGPL-3.0-only
import { useEffect, useRef, useState } from "react";
import { Modal, PanResponder, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { type Detail, DetailHeader } from "./detail";

/** How far the sheet must be dragged down before letting go closes it. */
const CLOSE_DISTANCE = 80;

/**
 * Design system §8.3: a detail over the screen on phones and tablets. Raised surface, rounded top
 * corners, a grabber, the scrim behind it. Closes on the scrim, the close button, a drag down from
 * the header, Escape on the web and the back gesture on Android. The modal keeps keyboard focus
 * inside it on the web, where it is the labelled dialog.
 */
export function BottomSheet({ title, content, onClose }: Detail) {
  const insets = useSafeAreaInsets();
  const [offset, setOffset] = useState(0);
  // The gesture handlers are made once; they reach the latest onClose through this ref.
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  // The ref is read only inside the gesture callbacks, never during render.
  // eslint-disable-next-line react-hooks/refs
  const [pan] = useState(() =>
    PanResponder.create({
      // The close button inside the header claims its own presses first, so this only takes the rest.
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => setOffset(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        setOffset(0);
        if (g.dy > CLOSE_DISTANCE) close.current();
      },
      onPanResponderTerminate: () => setOffset(0),
    }),
  );

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
      accessibilityLabel={title}
    >
      <View className="flex-1 justify-end" style={{ paddingTop: insets.top + 48 }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          onPress={onClose}
          className="absolute inset-0 bg-overlay-scrim"
        />
        <View
          className="mx-auto w-full max-w-[40rem] shrink rounded-t-xl bg-raised shadow-lg"
          style={{ paddingBottom: insets.bottom + 16, transform: [{ translateY: offset }] }}
        >
          <View {...pan.panHandlers} className="select-none gap-1 pt-2">
            <View className="h-1 w-9 self-center rounded-full bg-strong" />
            <DetailHeader title={title} onClose={onClose} />
          </View>
          <ScrollView className="shrink grow-0" contentContainerClassName="gap-4 px-5 pt-2">
            {content}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
